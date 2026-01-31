import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckInIcon,
  ExitToApp as CheckOutIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import bookingService, { Booking, CreateBookingDto } from '../services/bookingService';

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState({
    CustomerID: 0,
    RoomID: 0,
    CheckInDate: '',
    CheckOutDate: '',
    TotalPrice: 0,
    Status: 'Pending',
    Notes: '',
  });

  useEffect(() => {
    fetchBookings();
  }, [filterStatus]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      let data: Booking[];
      
      if (filterStatus === 'all') {
        data = await bookingService.getAll();
      } else {
        data = await bookingService.getByStatus(filterStatus);
      }
      
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (booking?: Booking) => {
    if (booking) {
      setSelectedBooking(booking);
      setFormData({
        CustomerID: booking.CustomerID,
        RoomID: booking.RoomID,
        CheckInDate: booking.CheckInDate.split('T')[0],
        CheckOutDate: booking.CheckOutDate.split('T')[0],
        TotalPrice: booking.TotalPrice,
        Status: booking.Status,
        Notes: booking.Notes || '',
      });
    } else {
      setSelectedBooking(null);
      setFormData({
        CustomerID: 0,
        RoomID: 0,
        CheckInDate: '',
        CheckOutDate: '',
        TotalPrice: 0,
        Status: 'Pending',
        Notes: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedBooking(null);
  };

  const handleSubmit = async () => {
    try {
      if (selectedBooking) {
        await bookingService.update(selectedBooking.BookingID, formData);
      } else {
        await bookingService.create(formData as CreateBookingDto);
      }
      fetchBookings();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving booking:', error);
    }
  };

  const handleCheckIn = async (id: number) => {
    try {
      await bookingService.checkin(id);
      fetchBookings();
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleCheckOut = async (id: number) => {
    try {
      await bookingService.checkout(id);
      fetchBookings();
    } catch (error) {
      console.error('Error checking out:', error);
    }
  };

  const handleCancel = async (id: number) => {
    if (window.confirm('Bạn có chắc muốn hủy đặt phòng này?')) {
      try {
        await bookingService.cancel(id);
        fetchBookings();
      } catch (error) {
        console.error('Error cancelling booking:', error);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc muốn xóa đặt phòng này?')) {
      try {
        await bookingService.delete(id);
        fetchBookings();
      } catch (error) {
        console.error('Error deleting booking:', error);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'CheckedIn':
        return 'info';
      case 'CheckedOut':
        return 'default';
      case 'Cancelled':
        return 'error';
      case 'Completed':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Quản Lý Đặt Phòng</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Tạo Đặt Phòng Mới
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        <Grid>
          <FormControl fullWidth>
            <InputLabel>Lọc theo trạng thái</InputLabel>
            <Select
              value={filterStatus}
              label="Lọc theo trạng thái"
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="Pending">Chờ xác nhận</MenuItem>
              <MenuItem value="Confirmed">Đã xác nhận</MenuItem>
              <MenuItem value="CheckedIn">Đã nhận phòng</MenuItem>
              <MenuItem value="CheckedOut">Đã trả phòng</MenuItem>
              <MenuItem value="Cancelled">Đã hủy</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Khách Hàng</TableCell>
              <TableCell>Số Phòng</TableCell>
              <TableCell>Check-in</TableCell>
              <TableCell>Check-out</TableCell>
              <TableCell>Tổng Tiền</TableCell>
              <TableCell>Trạng Thái</TableCell>
              <TableCell align="center">Thao Tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.BookingID}>
                <TableCell>{booking.BookingID}</TableCell>
                <TableCell>
                  <Typography variant="body2">{booking.CustomerName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {booking.CustomerPhone}
                  </Typography>
                </TableCell>
                <TableCell>{booking.RoomNumber}</TableCell>
                <TableCell>
                  {new Date(booking.CheckInDate).toLocaleDateString('vi-VN')}
                </TableCell>
                <TableCell>
                  {new Date(booking.CheckOutDate).toLocaleDateString('vi-VN')}
                </TableCell>
                <TableCell>
                  {booking.TotalPrice.toLocaleString('vi-VN')} VNĐ
                </TableCell>
                <TableCell>
                  <Chip
                    label={booking.Status}
                    color={getStatusColor(booking.Status)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleOpenDialog(booking)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  
                  {booking.Status === 'Confirmed' && (
                    <IconButton
                      size="small"
                      color="success"
                      onClick={() => handleCheckIn(booking.BookingID)}
                    >
                      <CheckInIcon fontSize="small" />
                    </IconButton>
                  )}
                  
                  {booking.Status === 'CheckedIn' && (
                    <IconButton
                      size="small"
                      color="info"
                      onClick={() => handleCheckOut(booking.BookingID)}
                    >
                      <CheckOutIcon fontSize="small" />
                    </IconButton>
                  )}
                  
                  {booking.Status === 'Pending' && (
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleCancel(booking.BookingID)}
                    >
                      <CancelIcon fontSize="small" />
                    </IconButton>
                  )}
                  
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(booking.BookingID)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedBooking ? 'Cập Nhật Đặt Phòng' : 'Tạo Đặt Phòng Mới'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid >
              <TextField
                fullWidth
                label="Mã Khách Hàng"
                type="number"
                value={formData.CustomerID}
                onChange={(e) =>
                  setFormData({ ...formData, CustomerID: Number(e.target.value) })
                }
              />
            </Grid>
            <Grid >
              <TextField
                fullWidth
                label="Mã Phòng"
                type="number"
                value={formData.RoomID}
                onChange={(e) =>
                  setFormData({ ...formData, RoomID: Number(e.target.value) })
                }
              />
            </Grid>
            <Grid >
              <TextField
                fullWidth
                label="Ngày Nhận Phòng"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.CheckInDate}
                onChange={(e) =>
                  setFormData({ ...formData, CheckInDate: e.target.value })
                }
              />
            </Grid>
            <Grid >
              <TextField
                fullWidth
                label="Ngày Trả Phòng"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.CheckOutDate}
                onChange={(e) =>
                  setFormData({ ...formData, CheckOutDate: e.target.value })
                }
              />
            </Grid>
            <Grid >
              <TextField
                fullWidth
                label="Tổng Tiền"
                type="number"
                value={formData.TotalPrice}
                onChange={(e) =>
                  setFormData({ ...formData, TotalPrice: Number(e.target.value) })
                }
              />
            </Grid>
            <Grid >
              <FormControl fullWidth>
                <InputLabel>Trạng Thái</InputLabel>
                <Select
                  value={formData.Status}
                  label="Trạng Thái"
                  onChange={(e) =>
                    setFormData({ ...formData, Status: e.target.value })
                  }
                >
                  <MenuItem value="Pending">Chờ xác nhận</MenuItem>
                  <MenuItem value="Confirmed">Đã xác nhận</MenuItem>
                  <MenuItem value="CheckedIn">Đã nhận phòng</MenuItem>
                  <MenuItem value="CheckedOut">Đã trả phòng</MenuItem>
                  <MenuItem value="Cancelled">Đã hủy</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid>
              <TextField
                fullWidth
                label="Ghi Chú"
                multiline
                rows={3}
                value={formData.Notes}
                onChange={(e) =>
                  setFormData({ ...formData, Notes: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {selectedBooking ? 'Cập Nhật' : 'Tạo Mới'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BookingManagement;
