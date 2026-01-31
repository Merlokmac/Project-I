import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  IconButton,
  Autocomplete,
  Card,
  CardContent,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Add as AddIcon,
  PersonAdd as PersonAddIcon,
  Search as SearchIcon,
  Hotel as HotelIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import bookingService from '../services/bookingService';
import customerService, { Customer, CreateCustomerData } from '../services/customerService';
import axios from 'axios';
import Grid from '@mui/material/GridLegacy';

const API_URL = 'http://localhost:8000/api';

interface Room {
  RoomID: number;
  RoomNumber: string;
  RoomTypeID: number;
  TypeName: string;
  BasePrice: number;
  Capacity: number;
  Status: string;
  Description: string;
}

const CreateBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Customer data
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState<CreateCustomerData>({
    FullName: '',
    PhoneNumber: '',
    IDCardNumber: '',
    Email: '',
    DateOfBirth: '',
    Address: '',
  });

  // Room data
  const [rooms, setRooms] = useState<Room[]>([]);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Booking data
  const [bookingData, setBookingData] = useState({
    CheckInDate: '',
    CheckOutDate: '',
    NumberOfGuests: 1,
    SpecialRequests: '',
  });

  const steps = ['Chọn khách hàng', 'Chọn phòng', 'Xác nhận thông tin'];

  useEffect(() => {
    fetchCustomers();
    fetchRooms();
  }, []);

  useEffect(() => {
    if (bookingData.CheckInDate && bookingData.CheckOutDate) {
      checkAvailableRooms();
    }
  }, [bookingData.CheckInDate, bookingData.CheckOutDate, rooms]);

  const fetchCustomers = async () => {
    try {
      const data = await customerService.getAll();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchRooms = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const checkAvailableRooms = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/rooms/available`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          checkInDate: bookingData.CheckInDate,
          checkOutDate: bookingData.CheckOutDate,
        },
      });
      setAvailableRooms(response.data);
    } catch (error) {
      console.error('Error checking available rooms:', error);
      // Fallback: filter rooms with status Available
      const filtered = rooms.filter((r) => r.Status === 'Available');
      setAvailableRooms(filtered);
    }
  };

  const handleNext = async () => {
    if (activeStep === 0) {
      // Validate customer
      if (!isNewCustomer && !selectedCustomer) {
        setErrorMessage('Vui lòng chọn khách hàng');
        return;
      }
      if (isNewCustomer && (!newCustomer.FullName || !newCustomer.PhoneNumber)) {
        setErrorMessage('Vui lòng nhập đầy đủ thông tin khách hàng');
        return;
      }

      // Create new customer if needed
      if (isNewCustomer) {
        setLoading(true);
        try {
          const result = await customerService.create({
            ...newCustomer,
            CreatedByEmployeeID: user?.EmployeeID,
          });
          const createdCustomer = await customerService.getById(result.CustomerID);
          setSelectedCustomer(createdCustomer);
          setIsNewCustomer(false);
        } catch (error: any) {
          setErrorMessage(error.response?.data?.message || 'Không thể tạo khách hàng');
          setLoading(false);
          return;
        } finally {
          setLoading(false);
        }
      }
    }

    if (activeStep === 1) {
      // Validate room and dates
      if (!selectedRoom) {
        setErrorMessage('Vui lòng chọn phòng');
        return;
      }
      if (!bookingData.CheckInDate || !bookingData.CheckOutDate) {
        setErrorMessage('Vui lòng chọn ngày nhận và trả phòng');
        return;
      }
      if (new Date(bookingData.CheckInDate) >= new Date(bookingData.CheckOutDate)) {
        setErrorMessage('Ngày trả phòng phải sau ngày nhận phòng');
        return;
      }
    }

    setErrorMessage('');
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const calculateTotalPrice = () => {
    if (!selectedRoom || !bookingData.CheckInDate || !bookingData.CheckOutDate) return 0;
    const checkIn = new Date(bookingData.CheckInDate);
    const checkOut = new Date(bookingData.CheckOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    return selectedRoom.BasePrice * nights;
  };

  const calculateNights = () => {
    if (!bookingData.CheckInDate || !bookingData.CheckOutDate) return 0;
    const checkIn = new Date(bookingData.CheckInDate);
    const checkOut = new Date(bookingData.CheckOutDate);
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleCreateBooking = async () => {
    if (!selectedCustomer || !selectedRoom) return;

    setLoading(true);
    try {
      const data = {
        RoomID: selectedRoom.RoomID,
        CustomerID: selectedCustomer.CustomerID,
        CheckInDate: bookingData.CheckInDate,
        CheckOutDate: bookingData.CheckOutDate,
        NumberOfGuests: bookingData.NumberOfGuests,
        SpecialRequests: bookingData.SpecialRequests,
        CreatedByEmployeeID: user?.EmployeeID,
        TotalPrice: 0 // TODO: aftẻ
      };

      await bookingService.create(data);
      setSuccessMessage('Tạo booking thành công!');
      setTimeout(() => {
        navigate('/receptionist/bookings');
      }, 2000);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra khi tạo booking');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Stack direction="row" spacing={2} mb={3}>
              <Button
                variant={!isNewCustomer ? 'contained' : 'outlined'}
                onClick={() => setIsNewCustomer(false)}
                startIcon={<SearchIcon />}
              >
                Chọn khách có sẵn
              </Button>
              <Button
                variant={isNewCustomer ? 'contained' : 'outlined'}
                onClick={() => setIsNewCustomer(true)}
                startIcon={<PersonAddIcon />}
              >
                Khách hàng mới
              </Button>
            </Stack>

            {!isNewCustomer ? (
              <Autocomplete
                options={customers}
                getOptionLabel={(option) =>
                  `${option.FullName} - ${option.PhoneNumber}${
                    option.IDCardNumber ? ` - ${option.IDCardNumber}` : ''
                  }`
                }
                value={selectedCustomer}
                onChange={(e, newValue) => setSelectedCustomer(newValue)}
                renderInput={(params) => (
                  <TextField {...params} label="Tìm kiếm khách hàng" fullWidth />
                )}
                renderOption={(props, option) => (
                  <li {...props}>
                    <Box>
                      <Typography fontWeight={600}>{option.FullName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {option.PhoneNumber} {option.IDCardNumber && `• ${option.IDCardNumber}`}
                      </Typography>
                    </Box>
                  </li>
                )}
              />
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="Họ và tên"
                    value={newCustomer.FullName}
                    onChange={(e) => setNewCustomer({ ...newCustomer, FullName: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="Số điện thoại"
                    value={newCustomer.PhoneNumber}
                    onChange={(e) =>
                      setNewCustomer({ ...newCustomer, PhoneNumber: e.target.value })
                    }
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="CMND/CCCD"
                    value={newCustomer.IDCardNumber}
                    onChange={(e) =>
                      setNewCustomer({ ...newCustomer, IDCardNumber: e.target.value })
                    }
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={newCustomer.Email}
                    onChange={(e) => setNewCustomer({ ...newCustomer, Email: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Ngày sinh"
                    type="date"
                    value={newCustomer.DateOfBirth}
                    onChange={(e) =>
                      setNewCustomer({ ...newCustomer, DateOfBirth: e.target.value })
                    }
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Địa chỉ"
                    value={newCustomer.Address}
                    onChange={(e) => setNewCustomer({ ...newCustomer, Address: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}
          </Box>
        );

      case 1:
        return (
          <Box>
            <Grid container spacing={3} mb={3}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Ngày nhận phòng"
                  type="date"
                  value={bookingData.CheckInDate}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, CheckInDate: e.target.value })
                  }
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: new Date().toISOString().split('T')[0] }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Ngày trả phòng"
                  type="date"
                  value={bookingData.CheckOutDate}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, CheckOutDate: e.target.value })
                  }
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    min: bookingData.CheckInDate || new Date().toISOString().split('T')[0],
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Số khách"
                  type="number"
                  value={bookingData.NumberOfGuests}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, NumberOfGuests: parseInt(e.target.value) })
                  }
                  inputProps={{ min: 1, max: 10 }}
                />
              </Grid>
            </Grid>

            <Typography variant="h6" fontWeight={700} mb={2}>
              Chọn phòng ({availableRooms.length} phòng có sẵn)
            </Typography>

            <Grid container spacing={2}>
              {availableRooms.length === 0 ? (
                <Grid item xs={12}>
                  <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <HotelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                      Không có phòng trống trong khoảng thời gian này
                    </Typography>
                  </Paper>
                </Grid>
              ) : (
                availableRooms.map((room) => (
                  <Grid item xs={12} md={6} key={room.RoomID}>
                    <Card
                      variant={selectedRoom?.RoomID === room.RoomID ? 'elevation' : 'outlined'}
                      sx={{
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        border: selectedRoom?.RoomID === room.RoomID ? 2 : 1,
                        borderColor:
                          selectedRoom?.RoomID === room.RoomID ? 'primary.main' : 'divider',
                        '&:hover': {
                          boxShadow: 4,
                          transform: 'translateY(-4px)',
                        },
                      }}
                      onClick={() => setSelectedRoom(room)}
                    >
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                          <Box>
                            <Typography variant="h6" fontWeight={700}>
                              Phòng {room.RoomNumber}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {room.TypeName}
                            </Typography>
                          </Box>
                          {selectedRoom?.RoomID === room.RoomID && (
                            <CheckIcon color="primary" sx={{ fontSize: 32 }} />
                          )}
                        </Box>

                        <Typography variant="body2" color="text.secondary" mb={2}>
                          {room.Description}
                        </Typography>

                        <Divider sx={{ my: 2 }} />

                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" color="text.secondary">
                            Sức chứa: {room.Capacity} khách
                          </Typography>
                          <Typography variant="h6" color="primary" fontWeight={700}>
                            {room.BasePrice.toLocaleString('vi-VN')}₫/đêm
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>

            <Box mt={3}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Yêu cầu đặc biệt (không bắt buộc)"
                value={bookingData.SpecialRequests}
                onChange={(e) =>
                  setBookingData({ ...bookingData, SpecialRequests: e.target.value })
                }
                placeholder="Ví dụ: Phòng tầng cao, view biển, giường đôi..."
              />
            </Box>
          </Box>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper variant="outlined" sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  Thông tin khách hàng
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={1.5}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color="text.secondary">Họ tên:</Typography>
                    <Typography fontWeight={600}>{selectedCustomer?.FullName}</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color="text.secondary">Điện thoại:</Typography>
                    <Typography fontWeight={600}>{selectedCustomer?.PhoneNumber}</Typography>
                  </Box>
                  {selectedCustomer?.IDCardNumber && (
                    <Box display="flex" justifyContent="space-between">
                      <Typography color="text.secondary">CMND/CCCD:</Typography>
                      <Typography fontWeight={600}>{selectedCustomer.IDCardNumber}</Typography>
                    </Box>
                  )}
                  {selectedCustomer?.Email && (
                    <Box display="flex" justifyContent="space-between">
                      <Typography color="text.secondary">Email:</Typography>
                      <Typography fontWeight={600}>{selectedCustomer.Email}</Typography>
                    </Box>
                  )}
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper variant="outlined" sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  Thông tin phòng
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={1.5}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color="text.secondary">Phòng:</Typography>
                    <Typography fontWeight={600}>{selectedRoom?.RoomNumber}</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color="text.secondary">Loại phòng:</Typography>
                    <Typography fontWeight={600}>{selectedRoom?.TypeName}</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color="text.secondary">Giá/đêm:</Typography>
                    <Typography fontWeight={600}>
                      {selectedRoom?.BasePrice.toLocaleString('vi-VN')}₫
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color="text.secondary">Số khách:</Typography>
                    <Typography fontWeight={600}>{bookingData.NumberOfGuests}</Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper variant="outlined" sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  Chi tiết đặt phòng
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography color="text.secondary" variant="body2">
                      Check-in
                    </Typography>
                    <Typography fontWeight={600}>
                      {new Date(bookingData.CheckInDate).toLocaleDateString('vi-VN')}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="text.secondary" variant="body2">
                      Check-out
                    </Typography>
                    <Typography fontWeight={600}>
                      {new Date(bookingData.CheckOutDate).toLocaleDateString('vi-VN')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                      <Typography color="text.secondary">Số đêm:</Typography>
                      <Typography fontWeight={600}>{calculateNights()} đêm</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {bookingData.SpecialRequests && (
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 3, bgcolor: 'warning.light' }}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Yêu cầu đặc biệt:
                  </Typography>
                  <Typography variant="body2">{bookingData.SpecialRequests}</Typography>
                </Paper>
              </Grid>
            )}

            <Grid item xs={12}>
              <Paper sx={{ p: 3, bgcolor: 'primary.light' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6" fontWeight={700} color="primary.dark">
                    Tổng thanh toán
                  </Typography>
                  <Typography variant="h4" fontWeight={700} color="primary.dark">
                    {calculateTotalPrice().toLocaleString('vi-VN')}₫
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={4}>
          <IconButton onClick={() => navigate('/receptionist/bookings')} sx={{ bgcolor: 'white' }}>
            <BackIcon />
          </IconButton>
          <Box
            sx={{
              p: 2,
              bgcolor: 'primary.main',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AddIcon sx={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Tạo Booking Mới
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Đặt phòng cho khách hàng
            </Typography>
          </Box>
        </Box>

        {/* Messages */}
        {successMessage && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {successMessage}
          </Alert>
        )}
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage('')}>
            {errorMessage}
          </Alert>
        )}

        {/* Stepper */}
        <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Stepper activeStep={activeStep}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* Content */}
        <Paper sx={{ p: 4, borderRadius: 2 }}>
          {renderStepContent(activeStep)}

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button disabled={activeStep === 0} onClick={handleBack} size="large">
              Quay lại
            </Button>
            <Box display="flex" gap={2}>
              <Button variant="outlined" onClick={() => navigate('/receptionist/bookings')}>
                Hủy
              </Button>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleCreateBooking}
                  disabled={loading}
                  size="large"
                  sx={{ px: 4 }}
                >
                  {loading ? 'Đang tạo...' : 'Tạo Booking'}
                </Button>
              ) : (
                <Button variant="contained" onClick={handleNext} size="large" sx={{ px: 4 }}>
                  Tiếp tục
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default CreateBookingPage;