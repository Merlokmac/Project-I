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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Hotel as HotelIcon,
  Phone as PhoneIcon,
  ArrowBack as BackIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import bookingService, { Booking } from '../services/bookingService';
import Grid from '@mui/material/GridLegacy';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

const BookingManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [tabValue, setTabValue] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [searchKeyword, statusFilter, tabValue, bookings]);

  const fetchBookings = async () => {
    try {
      const data = await bookingService.getAll();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setErrorMessage('Không thể tải danh sách đặt phòng');
    }
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    // Filter by tab
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (tabValue) {
      case 0: // All
        break;
      case 1: // Today
        filtered = filtered.filter((b) => {
          const checkIn = new Date(b.CheckInDate);
          checkIn.setHours(0, 0, 0, 0);
          return checkIn.getTime() === today.getTime();
        });
        break;
      case 2: // Upcoming
        filtered = filtered.filter((b) => {
          const checkIn = new Date(b.CheckInDate);
          return checkIn > today;
        });
        break;
      case 3: // Current
        filtered = filtered.filter((b) => b.Status === 'CheckedIn');
        break;
    }

    // Filter by status
    if (statusFilter !== 'All') {
      filtered = filtered.filter((b) => b.Status === statusFilter);
    }

    // Filter by keyword
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.CustomerName.toLowerCase().includes(keyword) ||
          b.CustomerPhone.includes(keyword) ||
          b.RoomNumber.toLowerCase().includes(keyword) ||
          b.BookingID.toString().includes(keyword)
      );
    }

    // Sort by date
    filtered.sort(
      (a, b) => new Date(b.BookingDate).getTime() - new Date(a.BookingDate).getTime()
    );

    setFilteredBookings(filtered);
  };

  const handleOpenDetail = (booking: Booking) => {
    setSelectedBooking(booking);
    setOpenDetailDialog(true);
  };

  const handleCloseDetail = () => {
    setOpenDetailDialog(false);
    setSelectedBooking(null);
  };

  const handleOpenCancel = (booking: Booking) => {
    setSelectedBooking(booking);
    setOpenCancelDialog(true);
  };

  const handleCloseCancel = () => {
    setOpenCancelDialog(false);
    setSelectedBooking(null);
    setCancelReason('');
  };

  const handleConfirmBooking = async (bookingId: number) => {
    setLoading(true);
    try {
      await bookingService.confirm(bookingId);
      setSuccessMessage('Xác nhận booking thành công!');
      fetchBookings();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    setLoading(true);
    try {
      await bookingService.cancel(selectedBooking.BookingID);
      setSuccessMessage('Hủy booking thành công!');
      handleCloseCancel();
      fetchBookings();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setErrorMessage(''), 3000);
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
      case 'CheckedIn':
        return 'info';
      case 'CheckedOut':
        return 'default';
      case 'Cancelled':
        return 'error';
      case 'Completed':
        return 'primary';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      Pending: 'Chờ xác nhận',
      Confirmed: 'Đã xác nhận',
      CheckedIn: 'Đã nhận phòng',
      CheckedOut: 'Đã trả phòng',
      Cancelled: 'Đã hủy',
      Completed: 'Hoàn thành',
    };
    return statusMap[status] || status;
  };

  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton onClick={() => navigate('/receptionist')} sx={{ bgcolor: 'white' }}>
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
              <HotelIcon sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Quản lý Booking
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Xem và quản lý tất cả đặt phòng
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/receptionist/create-booking')}
            sx={{ textTransform: 'none', fontWeight: 600, px: 3 }}
          >
            Tạo booking mới
          </Button>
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

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm theo tên, SĐT, phòng, mã booking..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  label="Trạng thái"
                  startAdornment={
                    <InputAdornment position="start">
                      <FilterIcon fontSize="small" />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="All">Tất cả</MenuItem>
                  <MenuItem value="Pending">Chờ xác nhận</MenuItem>
                  <MenuItem value="Confirmed">Đã xác nhận</MenuItem>
                  <MenuItem value="CheckedIn">Đã nhận phòng</MenuItem>
                  <MenuItem value="CheckedOut">Đã trả phòng</MenuItem>
                  <MenuItem value="Cancelled">Đã hủy</MenuItem>
                  <MenuItem value="Completed">Hoàn thành</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary" align="right">
                Tìm thấy: <strong>{filteredBookings.length}</strong> booking
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Tabs */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden', mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            variant="fullWidth"
            sx={{ bgcolor: '#f8f9fa', borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Tất cả" />
            <Tab label="Hôm nay" />
            <Tab label="Sắp tới" />
            <Tab label="Đang lưu trú" />
          </Tabs>
        </Paper>

        {/* Bookings Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8f9fa' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Mã</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Khách hàng</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Liên hệ</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Phòng</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Ngày đặt</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Check-in</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Check-out</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Số khách</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Tổng tiền</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Trạng thái</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 6 }}>
                      <HotelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary">
                        Không tìm thấy booking nào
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
                        <Box display="flex" alignItems="center" gap={1}>
                          <PhoneIcon fontSize="small" color="action" />
                          <Typography variant="body2">{booking.CustomerPhone}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={<HotelIcon />}
                          label={booking.RoomNumber}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(booking.BookingDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        {new Date(booking.CheckInDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        {new Date(booking.CheckOutDate).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>{booking.NumberOfGuests}</TableCell>
                      <TableCell>
                        <Typography fontWeight={600} color="primary">
                          {booking.TotalRoomCharge.toLocaleString('vi-VN')}₫
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusText(booking.Status)}
                          color={getStatusColor(booking.Status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleOpenDetail(booking)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          {booking.Status === 'Pending' && (
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleConfirmBooking(booking.BookingID)}
                            >
                              <ConfirmIcon fontSize="small" />
                            </IconButton>
                          )}
                          {(booking.Status === 'Pending' || booking.Status === 'Confirmed') && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleOpenCancel(booking)}
                            >
                              <CancelIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Detail Dialog */}
        <Dialog open={openDetailDialog} onClose={handleCloseDetail} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: 'primary.light', color: 'primary.dark' }}>
            <Typography variant="h5" fontWeight={700}>
              Chi tiết Booking #{selectedBooking?.BookingID}
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            {selectedBooking && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Thông tin khách hàng
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Stack spacing={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography color="text.secondary">Tên:</Typography>
                        <Typography fontWeight={600}>{selectedBooking.CustomerName}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography color="text.secondary">SĐT:</Typography>
                        <Typography fontWeight={600}>{selectedBooking.CustomerPhone}</Typography>
                      </Box>
                      {selectedBooking.CustomerEmail && (
                        <Box display="flex" justifyContent="space-between">
                          <Typography color="text.secondary">Email:</Typography>
                          <Typography fontWeight={600}>{selectedBooking.CustomerEmail}</Typography>
                        </Box>
                      )}
                    </Stack>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Thông tin phòng
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Stack spacing={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography color="text.secondary">Phòng:</Typography>
                        <Typography fontWeight={600}>{selectedBooking.RoomNumber}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography color="text.secondary">Loại:</Typography>
                        <Typography fontWeight={600}>{selectedBooking.RoomType}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography color="text.secondary">Số khách:</Typography>
                        <Typography fontWeight={600}>{selectedBooking.NumberOfGuests}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Chi tiết đặt phòng
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography color="text.secondary" variant="body2">
                          Ngày đặt
                        </Typography>
                        <Typography fontWeight={600}>
                          {new Date(selectedBooking.BookingDate).toLocaleString('vi-VN')}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography color="text.secondary" variant="body2">
                          Trạng thái
                        </Typography>
                        <Chip
                          label={getStatusText(selectedBooking.Status)}
                          color={getStatusColor(selectedBooking.Status)}
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <Typography color="text.secondary" variant="body2">
                          Check-in
                        </Typography>
                        <Typography fontWeight={600}>
                          {new Date(selectedBooking.CheckInDate).toLocaleDateString('vi-VN')}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography color="text.secondary" variant="body2">
                          Check-out
                        </Typography>
                        <Typography fontWeight={600}>
                          {new Date(selectedBooking.CheckOutDate).toLocaleDateString('vi-VN')}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                {selectedBooking.SpecialRequests && (
                  <Grid item xs={12}>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'warning.light' }}>
                      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                        Yêu cầu đặc biệt:
                      </Typography>
                      <Typography variant="body2">{selectedBooking.SpecialRequests}</Typography>
                    </Paper>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: 'primary.light' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="h6" fontWeight={700} color="primary.dark">
                        Tổng tiền
                      </Typography>
                      <Typography variant="h5" fontWeight={700} color="primary.dark">
                        {selectedBooking.TotalRoomCharge.toLocaleString('vi-VN')}₫
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDetail} variant="contained">
              Đóng
            </Button>
          </DialogActions>
        </Dialog>

        {/* Cancel Dialog */}
        <Dialog open={openCancelDialog} onClose={handleCloseCancel} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: 'error.light', color: 'error.dark' }}>
            <Box display="flex" alignItems="center" gap={2}>
              <CancelIcon sx={{ fontSize: 32 }} />
              <Typography variant="h5" fontWeight={700}>
                Hủy Booking
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Bạn có chắc muốn hủy booking #{selectedBooking?.BookingID}?
            </Alert>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Lý do hủy"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Nhập lý do hủy booking..."
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button onClick={handleCloseCancel} variant="outlined">
              Không
            </Button>
            <Button
              onClick={handleCancelBooking}
              variant="contained"
              color="error"
              disabled={loading}
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận hủy'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default BookingManagementPage;