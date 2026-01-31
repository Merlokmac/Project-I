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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ExitToApp as CheckOutIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Hotel as HotelIcon,
  CalendarToday as CalendarIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Receipt as ReceiptIcon,
  ArrowBack as BackIcon,
  Print as PrintIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import bookingService, { Booking } from '../services/bookingService';
import invoiceService, { Invoice } from '../services/invoiceService';
import Grid from '@mui/material/GridLegacy';

const CheckOutPage: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openInvoiceDialog, setOpenInvoiceDialog] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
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
      const data = await bookingService.getByStatus('CheckedIn');
      setBookings(data);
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

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleCheckOut = async () => {
    if (!selectedBooking) return;

    setLoading(true);
    try {
      // Check-out
      await bookingService.checkout(selectedBooking.BookingID);

      // Create invoice if not exists
      try {
        // const existingInvoice = await invoiceService.getByBooking(selectedBooking.BookingID);
        // setInvoice(existingInvoice);
      } catch (error) {
        // Create new invoice
        // const invoiceData = {
        //   BookingID: selectedBooking.BookingID,
        //   TotalAmount: selectedBooking.TotalRoomCharge,
        //   PaymentStatus: 'Unpaid',
        //   Notes: `Check-out tại ${new Date().toLocaleString('vi-VN')}`,
        // };
        // const result = await invoiceService.create(invoiceData);
        // const newInvoice = await invoiceService.getById(result.InvoiceID);
        // setInvoice(newInvoice);
      }

      setSuccessMessage('Check-out thành công!');
      setOpenDialog(false);
      setOpenInvoiceDialog(true);
      fetchBookings();
    } catch (error: any) {
      console.error('Error checking out:', error);
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra khi check-out');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!invoice) return;

    setLoading(true);
    try {
      // await invoiceService.payment(invoice.InvoiceID, paymentMethod);
      setSuccessMessage('Thanh toán thành công!');
      setOpenInvoiceDialog(false);
      setInvoice(null);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error: any) {
      console.error('Error processing payment:', error);
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra khi thanh toán');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintInvoice = () => {
    if (!invoice) return;
    window.print();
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
              bgcolor: 'info.main',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckOutIcon sx={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Check-out & Thanh toán
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Trả phòng và xuất hóa đơn cho khách hàng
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
          <Box sx={{ p: 3, bgcolor: 'info.light' }}>
            <Typography variant="h6" fontWeight={700} color="info.dark">
              Khách đang lưu trú ({filteredBookings.length})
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
                  <TableCell sx={{ fontWeight: 700 }}>Ngày nhận</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Ngày trả</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Số đêm</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Tổng tiền</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                      <HotelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary">
                        Không có khách nào đang lưu trú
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
                        <Typography variant="body2">{booking.CustomerPhone}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={<HotelIcon />}
                          label={booking.RoomNumber}
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(booking.CheckInDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        {new Date(booking.CheckOutDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight={600}>
                          {calculateNights(booking.CheckInDate, booking.CheckOutDate)} đêm
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight={700} color="primary.main">
                          {booking.TotalRoomCharge.toLocaleString('vi-VN')}₫
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="info"
                          size="small"
                          startIcon={<CheckOutIcon />}
                          onClick={() => handleOpenDialog(booking)}
                          sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                          Check-out
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Check-out Confirmation Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: 'info.light', color: 'info.dark' }}>
            <Box display="flex" alignItems="center" gap={2}>
              <CheckOutIcon sx={{ fontSize: 32 }} />
              <Typography variant="h5" fontWeight={700}>
                Xác nhận Check-out
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            {selectedBooking && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Alert severity="warning" icon={<ReceiptIcon />}>
                    <Typography variant="body2" fontWeight={600}>
                      Hóa đơn sẽ được tạo tự động sau khi check-out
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
                          <Typography color="text.secondary">Số đêm:</Typography>
                          <Typography fontWeight={600}>
                            {calculateNights(
                              selectedBooking.CheckInDate,
                              selectedBooking.CheckOutDate
                            )}{' '}
                            đêm
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Paper sx={{ p: 3, bgcolor: 'primary.light' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="h6" fontWeight={700} color="primary.dark">
                        Tổng thanh toán
                      </Typography>
                      <Typography variant="h4" fontWeight={700} color="primary.dark">
                        {selectedBooking.TotalRoomCharge.toLocaleString('vi-VN')}₫
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button onClick={handleCloseDialog} variant="outlined" size="large">
              Hủy
            </Button>
            <Button
              onClick={handleCheckOut}
              variant="contained"
              color="info"
              size="large"
              disabled={loading}
              startIcon={<CheckOutIcon />}
              sx={{ px: 4 }}
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận Check-out'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Invoice & Payment Dialog */}
        <Dialog open={openInvoiceDialog} onClose={() => {}} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: 'success.light', color: 'success.dark' }}>
            <Box display="flex" alignItems="center" gap={2}>
              <ReceiptIcon sx={{ fontSize: 32 }} />
              <Typography variant="h5" fontWeight={700}>
                Hóa đơn thanh toán
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            {invoice && (
              <Box id="invoice-content">
                <Paper sx={{ p: 4, mb: 3 }}>
                  {/* Invoice Header */}
                  <Box textAlign="center" mb={4}>
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                      HÓA ĐƠN THANH TOÁN
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Mã hóa đơn: #{invoice.InvoiceID}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ngày: {new Date(invoice.CreatedAt).toLocaleString('vi-VN')}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  {/* Customer Info */}
                  <Grid container spacing={3} mb={3}>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Thông tin khách hàng
                      </Typography>
                      <Typography fontWeight={600}>{invoice.CustomerName}</Typography>
                      <Typography variant="body2">{invoice.CustomerPhone}</Typography>
                      {invoice.CustomerEmail && (
                        <Typography variant="body2">{invoice.CustomerEmail}</Typography>
                      )}
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Thông tin phòng
                      </Typography>
                      <Typography fontWeight={600}>Phòng {invoice.RoomNumber}</Typography>
                      <Typography variant="body2">
                        Check-in: {new Date(invoice.CheckInDate).toLocaleDateString('vi-VN')}
                      </Typography>
                      <Typography variant="body2">
                        Check-out: {new Date(invoice.CheckOutDate).toLocaleDateString('vi-VN')}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 3 }} />

                  {/* Invoice Details */}
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Mô tả</TableCell>
                          <TableCell align="right">Số lượng</TableCell>
                          <TableCell align="right">Đơn giá</TableCell>
                          <TableCell align="right">Thành tiền</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Tiền phòng</TableCell>
                          <TableCell align="right">
                            {calculateNights(invoice.CheckInDate, invoice.CheckOutDate)} đêm
                          </TableCell>
                          <TableCell align="right">
                            {invoice.PricePerNight?.toLocaleString('vi-VN')}₫
                          </TableCell>
                          <TableCell align="right">
                            {invoice.TotalAmount.toLocaleString('vi-VN')}₫
                          </TableCell>
                        </TableRow>
                        {invoice.Services?.map((service, index) => (
                          <TableRow key={index}>
                            <TableCell>{service.ServiceName}</TableCell>
                            <TableCell align="right">{service.Quantity}</TableCell>
                            <TableCell align="right">
                              {service.ServicePrice.toLocaleString('vi-VN')}₫
                            </TableCell>
                            <TableCell align="right">
                              {service.TotalPrice.toLocaleString('vi-VN')}₫
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Divider sx={{ my: 3 }} />

                  {/* Total */}
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h5" fontWeight={700}>
                      TỔNG CỘNG:
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="primary.main">
                      {invoice.TotalAmount.toLocaleString('vi-VN')}₫
                    </Typography>
                  </Box>
                </Paper>

                {/* Payment Method Selection */}
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Phương thức thanh toán
                  </Typography>
                  <FormControl fullWidth sx={{ mt: 2 }}>
                    <InputLabel>Chọn phương thức</InputLabel>
                    <Select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      label="Chọn phương thức"
                    >
                      <MenuItem value="Cash">Tiền mặt</MenuItem>
                      <MenuItem value="Card">Thẻ tín dụng</MenuItem>
                      <MenuItem value="Transfer">Chuyển khoản</MenuItem>
                      <MenuItem value="E-Wallet">Ví điện tử</MenuItem>
                    </Select>
                  </FormControl>
                </Paper>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button
              onClick={handlePrintInvoice}
              variant="outlined"
              startIcon={<PrintIcon />}
              size="large"
            >
              In hóa đơn
            </Button>
            <Button
              onClick={handlePayment}
              variant="contained"
              color="success"
              size="large"
              disabled={loading}
              startIcon={<PaymentIcon />}
              sx={{ px: 4 }}
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default CheckOutPage;