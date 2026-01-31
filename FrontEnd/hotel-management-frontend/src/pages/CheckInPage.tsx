import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Alert,
  Stack,
  IconButton,
  InputAdornment,
  Card,
  CardContent,
} from '@mui/material';
import {
  CheckCircle as CheckInIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Hotel as HotelIcon,
  CalendarToday as CalendarIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CreditCard as CardIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import bookingService, { Booking } from '../services/bookingService';
import Grid from '@mui/material/GridLegacy';

const CheckInPage: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [searchKeyword, bookings]);

  const fetchBookings = async () => {
    try {
      const data = await bookingService.getToday();
      // Filter only Confirmed bookings for check-in
      const confirmedBookings = data.filter(
        (b) => b.Status === 'Confirmed' || b.Status === 'Pending'
      );
      setBookings(confirmedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setErrorMessage('Không thể tải danh sách đặt phòng');
    }
  };

  const filterBookings = () => {
    if (!searchKeyword.trim()) {
      setFilteredBookings(bookings);
      return;
    }

    const keyword = searchKeyword.toLowerCase();
    const filtered = bookings.filter(
      (b) =>
        b.CustomerName.toLowerCase().includes(keyword) ||
        b.CustomerPhone.includes(keyword) ||
        b.RoomNumber.toLowerCase().includes(keyword) ||
        b.BookingID.toString().includes(keyword)
    );
    setFilteredBookings(filtered);
  };

  const handleOpenDialog = (booking: Booking) => {
    setSelectedBooking(booking);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedBooking(null);
  };

  const handleCheckIn = async () => {
    if (!selectedBooking) return;

    setLoading(true);
    try {
      await bookingService.checkin(selectedBooking.BookingID);
      setSuccessMessage(
        `Check-in thành công cho ${selectedBooking.CustomerName} - Phòng ${selectedBooking.RoomNumber}`
      );
      setOpenDialog(false);
      fetchBookings();
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error: any) {
      console.error('Error checking in:', error);
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra khi check-in');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'success';
      case 'Pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'Đã xác nhận';
      case 'Pending':
        return 'Chờ xác nhận';
      default:
        return status;
    }
  };

  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={4}>
          <IconButton onClick={() => navigate('/receptionist')} sx={{ bgcolor: 'white' }}>
            <BackIcon />
          </IconButton>
          <Box
            sx={{
              p: 2,
              bgcolor: 'success.main',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckInIcon sx={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Check-in Khách
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Nhận phòng cho khách hàng đã đặt
            </Typography>
          </Box>
        </Box>

        {/* Messages */}
        {successMessage && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage('')}>
            {errorMessage}
          </Alert>
        )}

        {/* Search Bar */}
        <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <TextField
            fullWidth
            placeholder="Tìm kiếm theo tên khách, số điện thoại, số phòng, mã booking..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />
        </Paper>

        {/* Bookings Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Box sx={{ p: 3, bgcolor: 'primary.light' }}>
            <Typography variant="h6" fontWeight={700} color="primary.dark">
              Danh sách đặt phòng hôm nay ({filteredBookings.length})
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8f9fa' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Mã Booking</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Khách hàng</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Liên hệ</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Phòng</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Loại phòng</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Ngày nhận</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Ngày trả</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Trạng thái</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                      <HotelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary">
                        Không có booking nào cần check-in
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => (
                    <TableRow key={booking.BookingID} hover>
                      <TableCell>
                        <Typography fontWeight={600}>#{booking.BookingID}</Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <PersonIcon fontSize="small" color="action" />
                          <Typography fontWeight={600}>{booking.CustomerName}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                            <PhoneIcon fontSize="small" color="action" />
                            <Typography variant="body2">{booking.CustomerPhone}</Typography>
                          </Box>
                          {booking.CustomerEmail && (
                            <Box display="flex" alignItems="center" gap={1}>
                              <EmailIcon fontSize="small" color="action" />
                              <Typography variant="body2">{booking.CustomerEmail}</Typography>
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={<HotelIcon />}
                          label={booking.RoomNumber}
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{booking.RoomType}</TableCell>
                      <TableCell>
                        {new Date(booking.CheckInDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        {new Date(booking.CheckOutDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusText(booking.Status)}
                          color={getStatusColor(booking.Status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          startIcon={<CheckInIcon />}
                          onClick={() => handleOpenDialog(booking)}
                          sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                          Check-in
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Check-in Confirmation Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: 'success.light', color: 'success.dark' }}>
            <Box display="flex" alignItems="center" gap={2}>
              <CheckInIcon sx={{ fontSize: 32 }} />
              <Typography variant="h5" fontWeight={700}>
                Xác nhận Check-in
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            {selectedBooking && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Alert severity="info" icon={<HotelIcon />}>
                    <Typography variant="body2" fontWeight={600}>
                      Bạn đang check-in cho booking #{selectedBooking.BookingID}
                    </Typography>
                  </Alert>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Thông tin khách hàng
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Stack spacing={1.5}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <PersonIcon fontSize="small" color="primary" />
                          <Typography fontWeight={600}>{selectedBooking.CustomerName}</Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <PhoneIcon fontSize="small" color="primary" />
                          <Typography>{selectedBooking.CustomerPhone}</Typography>
                        </Box>
                        {selectedBooking.CustomerEmail && (
                          <Box display="flex" alignItems="center" gap={1}>
                            <EmailIcon fontSize="small" color="primary" />
                            <Typography>{selectedBooking.CustomerEmail}</Typography>
                          </Box>
                        )}
                        {/* {selectedBooking.IDCardNumber && (
                          <Box display="flex" alignItems="center" gap={1}>
                            <CardIcon fontSize="small" color="primary" />
                            <Typography>{selectedBooking.IDCardNumber}</Typography>
                          </Box>
                        )} */}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Thông tin phòng
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Stack spacing={1.5}>
                        <Box display="flex" justifyContent="space-between">
                          <Typography color="text.secondary">Số phòng:</Typography>
                          <Typography fontWeight={600}>{selectedBooking.RoomNumber}</Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography color="text.secondary">Loại phòng:</Typography>
                          <Typography fontWeight={600}>{selectedBooking.RoomType}</Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography color="text.secondary">Số khách:</Typography>
                          <Typography fontWeight={600}>
                            {selectedBooking.NumberOfGuests} người
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography color="text.secondary">Tổng tiền:</Typography>
                          <Typography fontWeight={700} color="primary.main">
                            {selectedBooking.TotalRoomCharge.toLocaleString('vi-VN')}₫
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ bgcolor: 'grey.50' }}>
                    <CardContent>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <CalendarIcon fontSize="small" color="primary" />
                            <Typography variant="subtitle2" color="text.secondary">
                              Ngày nhận phòng
                            </Typography>
                          </Box>
                          <Typography variant="h6" fontWeight={700}>
                            {new Date(selectedBooking.CheckInDate).toLocaleDateString('vi-VN')}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <CalendarIcon fontSize="small" color="error" />
                            <Typography variant="subtitle2" color="text.secondary">
                              Ngày trả phòng
                            </Typography>
                          </Box>
                          <Typography variant="h6" fontWeight={700}>
                            {new Date(selectedBooking.CheckOutDate).toLocaleDateString('vi-VN')}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>

                {selectedBooking.SpecialRequests && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2, bgcolor: 'warning.light' }}>
                      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                        Yêu cầu đặc biệt:
                      </Typography>
                      <Typography variant="body2">{selectedBooking.SpecialRequests}</Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button onClick={handleCloseDialog} variant="outlined" size="large">
              Hủy
            </Button>
            <Button
              onClick={handleCheckIn}
              variant="contained"
              color="success"
              size="large"
              disabled={loading}
              startIcon={<CheckInIcon />}
              sx={{ px: 4 }}
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận Check-in'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default CheckInPage;