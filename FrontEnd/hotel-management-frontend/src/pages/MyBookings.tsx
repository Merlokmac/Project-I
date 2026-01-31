import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Paper,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  LinearProgress,
  Snackbar,
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  Hotel as HotelIcon,
  AttachMoney as MoneyIcon,
  Info as InfoIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  Cancel as CancelIcon,
  Receipt as ReceiptIcon,
  RoomService as ServiceIcon,
  Person as PersonIcon,
  ArrowBack,
  BookOnline,
  Person,
  Logout,
  Login,
  PersonAdd
} from '@mui/icons-material';
import bookingService, { Booking } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import Grid from '@mui/material/GridLegacy';
import CustomerHeader from '../components/CustomerHeader';
import { useNavigate } from 'react-router-dom';

const PRIMARY = '#0F4C81';
const GOLD = '#C9A24D';
const BG_SOFT = '#F4F7FB';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index } = props;
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const MyBookings: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  useEffect(() => {
    if (user?.CustomerID) {
      fetchMyBookings();
    }
  }, [user]);

  const fetchMyBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getByCustomer(user!.CustomerID as number);
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      showSnackbar('Không thể tải danh sách đặt phòng', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleViewDetail = (booking: Booking) => {
    setSelectedBooking(booking);
    setOpenDialog(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMyBookingsClick = () => {
    handleMenuClose();
    navigate('/customer/my-bookings');
  };

  const handleProfileClick = () => {
    handleMenuClose();
    navigate('/customer/profile');
  };

  const handleLogoutClick = () => {
    handleMenuClose();
    logout();
    navigate('/');
  };
  
  const handleCancelBooking = async (id: number) => {
    if (window.confirm('Bạn có chắc muốn hủy đặt phòng này?')) {
      try {
        await bookingService.cancel(id);
        fetchMyBookings();
        showSnackbar('Đã hủy đặt phòng thành công', 'success');
      } catch (error) {
        console.error('Error cancelling booking:', error);
        showSnackbar('Có lỗi xảy ra khi hủy đặt phòng', 'error');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed': return 'success';
      case 'Pending': return 'warning';
      case 'CheckedIn': return 'info';
      case 'CheckedOut': return 'default';
      case 'Cancelled': return 'error';
      case 'Completed': return 'success';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'Confirmed': return 'Đã xác nhận';
      case 'Pending': return 'Chờ xác nhận';
      case 'CheckedIn': return 'Đã nhận phòng';
      case 'CheckedOut': return 'Đã trả phòng';
      case 'Cancelled': return 'Đã hủy';
      case 'Completed': return 'Hoàn thành';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Confirmed': return <CheckIcon />;
      case 'Pending': return <ScheduleIcon />;
      case 'CheckedIn': return <HotelIcon />;
      case 'Cancelled': return <CancelIcon />;
      default: return <InfoIcon />;
    }
  };

  const filterBookings = (status: string) => {
    switch (status) {
      case 'upcoming':
        return bookings.filter(b => 
          ['Pending', 'Confirmed'].includes(b.Status) && 
          new Date(b.CheckInDate) > new Date()
        );
      case 'current':
        return bookings.filter(b => b.Status === 'CheckedIn');
      case 'past':
        return bookings.filter(b => 
          ['CheckedOut', 'Completed'].includes(b.Status)
        );
      case 'cancelled':
        return bookings.filter(b => b.Status === 'Cancelled');
      default:
        return bookings;
    }
  };

  const getDaysUntilCheckIn = (checkInDate: string) => {
    const days = Math.ceil((new Date(checkInDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    return days;
  };

  if (loading) {
    return (
      <Box minHeight="100vh" bgcolor={BG_SOFT}>
        <CustomerHeader fullName={user?.FullName} onLogout={logout} />
        <Container sx={{ py: 4 }}>
          <LinearProgress sx={{ borderRadius: 2 }} />
          <Typography align="center" sx={{ mt: 2 }}>Đang tải...</Typography>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: BG_SOFT, minHeight: '100vh' }}>
      <AppBar position="sticky" elevation={3} sx={{ 
            bgcolor: PRIMARY,
          }}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Box display="flex" alignItems="center">
                <Button
                  startIcon={<ArrowBack />}
                  onClick={() => navigate('/')}
                  sx={{ color: 'white', mr: 2, fontWeight: 600 }}
                >
                  Trang Chủ
                </Button>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Đặt phòng của tôi
                </Typography>
              </Box>
    
              {/* Conditional rendering based on authentication */}
              {isAuthenticated && user ? (
                <Box display="flex" alignItems="center" gap={2}>
                  <Typography color="white" fontWeight={600} sx={{ display: { xs: 'none', sm: 'block' } }}>
                    {user.FullName}
                  </Typography>
                  <IconButton
                    onClick={handleMenuOpen}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.3)',
                      },
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: GOLD,
                        color: PRIMARY,
                        width: 40,
                        height: 40,
                        fontWeight: 800,
                      }}
                    >
                      {user.FullName?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    PaperProps={{
                      sx: {
                        mt: 1.5,
                        minWidth: 200,
                        borderRadius: 2,
                      },
                    }}
                  >
                    <MenuItem onClick={handleMyBookingsClick}>
                      <BookOnline sx={{ mr: 2, color: PRIMARY }} />
                      Đặt Phòng Của Tôi
                    </MenuItem>
                    <MenuItem onClick={handleProfileClick}>
                      <Person sx={{ mr: 2, color: PRIMARY }} />
                      Thông Tin Cá Nhân
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogoutClick}>
                      <Logout sx={{ mr: 2, color: 'error.main' }} />
                      Đăng Xuất
                    </MenuItem>
                  </Menu>
                </Box>
              ) : (
                <Box display="flex" gap={1}>
                  <Button
                    startIcon={<Login />}
                    onClick={() => navigate('/login')}
                    sx={{ 
                      color: 'white', 
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.1)',
                      }
                    }}
                  >
                    Đăng Nhập
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<PersonAdd />}
                    onClick={() => navigate('/register')}
                    sx={{
                      bgcolor: 'white',
                      color: PRIMARY,
                      fontWeight: 700,
                      '&:hover': { 
                        bgcolor: '#f1f1f1',
                      },
                    }}
                  >
                    Đăng Ký
                  </Button>
                </Box>
              )}
            </Toolbar>
          </AppBar>
      <Container sx={{ py: 4 }} maxWidth="xl">
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            background: `linear-gradient(135deg, ${PRIMARY} 0%, #1E6FB8 100%)`,
            color: 'white',
            borderRadius: 4,
          }}
        >
          <Typography variant="h3" fontWeight={800} gutterBottom>
            Đặt Phòng Của Tôi
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Quản lý tất cả các đặt phòng của bạn
          </Typography>
        </Paper>

        {/* Statistics Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                textAlign: 'center', 
                p: 3,
                borderRadius: 4,
                border: '1px solid #E5EAF0',
                transition: 'all .3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,.1)',
                },
              }}
            >
              <Avatar sx={{ bgcolor: 'warning.main', mx: 'auto', mb: 2, width: 64, height: 64 }}>
                <ScheduleIcon fontSize="large" />
              </Avatar>
              <Typography variant="h3" fontWeight={800} color={PRIMARY}>
                {filterBookings('upcoming').length}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Sắp Tới
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                textAlign: 'center', 
                p: 3,
                borderRadius: 4,
                border: '1px solid #E5EAF0',
                transition: 'all .3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,.1)',
                },
              }}
            >
              <Avatar sx={{ bgcolor: 'info.main', mx: 'auto', mb: 2, width: 64, height: 64 }}>
                <HotelIcon fontSize="large" />
              </Avatar>
              <Typography variant="h3" fontWeight={800} color={PRIMARY}>
                {filterBookings('current').length}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Đang Ở
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                textAlign: 'center', 
                p: 3,
                borderRadius: 4,
                border: '1px solid #E5EAF0',
                transition: 'all .3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,.1)',
                },
              }}
            >
              <Avatar sx={{ bgcolor: 'success.main', mx: 'auto', mb: 2, width: 64, height: 64 }}>
                <CheckIcon fontSize="large" />
              </Avatar>
              <Typography variant="h3" fontWeight={800} color={PRIMARY}>
                {filterBookings('past').length}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Đã Hoàn Thành
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card 
              elevation={0}
              sx={{ 
                textAlign: 'center', 
                p: 3,
                borderRadius: 4,
                border: '1px solid #E5EAF0',
                transition: 'all .3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,.1)',
                },
              }}
            >
              <Avatar sx={{ bgcolor: 'error.main', mx: 'auto', mb: 2, width: 64, height: 64 }}>
                <CancelIcon fontSize="large" />
              </Avatar>
              <Typography variant="h3" fontWeight={800} color={PRIMARY}>
                {filterBookings('cancelled').length}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Đã Hủy
              </Typography>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Paper elevation={0} sx={{ mb: 4, borderRadius: 4, border: '1px solid #E5EAF0' }}>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            sx={{
              '& .MuiTab-root': {
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                color: 'text.secondary',
              },
              '& .Mui-selected': {
                color: PRIMARY,
              },
            }}
          >
            <Tab label={`Sắp Tới (${filterBookings('upcoming').length})`} />
            <Tab label={`Đang Ở (${filterBookings('current').length})`} />
            <Tab label={`Đã Hoàn Thành (${filterBookings('past').length})`} />
            <Tab label={`Đã Hủy (${filterBookings('cancelled').length})`} />
          </Tabs>
        </Paper>

        {/* Tab Panels */}
        <TabPanel value={tabValue} index={0}>
          <BookingList
            bookings={filterBookings('upcoming')}
            onViewDetail={handleViewDetail}
            onCancel={handleCancelBooking}
            showCancel={true}
            getDaysUntilCheckIn={getDaysUntilCheckIn}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          <BookingList
            bookings={filterBookings('current')}
            onViewDetail={handleViewDetail}
            onCancel={handleCancelBooking}
            showCancel={false}
            getDaysUntilCheckIn={getDaysUntilCheckIn}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          <BookingList
            bookings={filterBookings('past')}
            onViewDetail={handleViewDetail}
            onCancel={handleCancelBooking}
            showCancel={false}
            getDaysUntilCheckIn={getDaysUntilCheckIn}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabPanel>
        <TabPanel value={tabValue} index={3}>
          <BookingList
            bookings={filterBookings('cancelled')}
            onViewDetail={handleViewDetail}
            onCancel={handleCancelBooking}
            showCancel={false}
            getDaysUntilCheckIn={getDaysUntilCheckIn}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabPanel>

        {/* Detail Dialog */}
        <Dialog 
          open={openDialog} 
          onClose={() => setOpenDialog(false)} 
          maxWidth="md" 
          fullWidth
          PaperProps={{
            sx: { borderRadius: 4 }
          }}
        >
          <DialogTitle sx={{ bgcolor: PRIMARY, color: 'white', fontWeight: 800 }}>
            <Box display="flex" alignItems="center" gap={2}>
              <HotelIcon />
              <Typography variant="h5" fontWeight={800}>Chi Tiết Đặt Phòng</Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            {selectedBooking && (
              <Grid container spacing={3}>
                {/* Status */}
                <Grid item xs={12}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" fontWeight={700}>
                      Trạng Thái
                    </Typography>
                    <Chip
                      icon={getStatusIcon(selectedBooking.Status)}
                      label={getStatusText(selectedBooking.Status)}
                      color={getStatusColor(selectedBooking.Status)}
                      size="medium"
                      sx={{ fontWeight: 700, fontSize: '0.9rem', px: 2 }}
                    />
                  </Box>
                  <Divider sx={{ mt: 2 }} />
                </Grid>

                {/* Room Info */}
                <Grid item xs={12}>
                  <Paper sx={{ p: 3, bgcolor: BG_SOFT, borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700} color={PRIMARY} gutterBottom>
                      <HotelIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Thông Tin Phòng
                    </Typography>
                    <Grid container spacing={2} mt={1}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Số Phòng
                        </Typography>
                        <Typography variant="h6" fontWeight={800}>
                          {selectedBooking.RoomNumber}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Loại Phòng
                        </Typography>
                        <Typography variant="h6" fontWeight={800}>
                          {selectedBooking.RoomType || 'N/A'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                {/* Date Info */}
                <Grid item xs={12}>
                  <Paper sx={{ p: 3, bgcolor: BG_SOFT, borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700} color={PRIMARY} gutterBottom>
                      <CalendarIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Thời Gian
                    </Typography>
                    <Grid container spacing={2} mt={1}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Ngày Nhận Phòng
                        </Typography>
                        <Typography variant="body1" fontWeight={700}>
                          {new Date(selectedBooking.CheckInDate).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          14:00
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Ngày Trả Phòng
                        </Typography>
                        <Typography variant="body1" fontWeight={700}>
                          {new Date(selectedBooking.CheckOutDate).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          12:00
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Số Đêm
                        </Typography>
                        <Typography variant="body1" fontWeight={700}>
                          {Math.ceil(
                            (new Date(selectedBooking.CheckOutDate).getTime() -
                              new Date(selectedBooking.CheckInDate).getTime()) /
                              (1000 * 3600 * 24)
                          )}{' '}
                          đêm
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                {/* Price Info */}
                <Grid item xs={12}>
                  <Paper 
                    sx={{ 
                      p: 3, 
                      background: `linear-gradient(135deg, ${PRIMARY} 0%, #1E6FB8 100%)`,
                      borderRadius: 3,
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="h6" color="white" fontWeight={700}>
                        Tổng Chi Phí
                      </Typography>
                      <Typography variant="h4" color="white" fontWeight={800}>
                        {(selectedBooking.TotalRoomCharge || selectedBooking.TotalPrice || 0).toLocaleString('vi-VN')} ₫
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>

                {/* Notes */}
                {selectedBooking.Notes && (
                  <Grid item xs={12}>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
                      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                        Ghi Chú
                      </Typography>
                      <Typography variant="body2">{selectedBooking.Notes}</Typography>
                    </Paper>
                  </Grid>
                )}

                {/* Contact Info */}
                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" gutterBottom color={PRIMARY} fontWeight={700}>
                      Liên Hệ & Hỗ Trợ
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <List dense>
                      <ListItem>
                        <ListItemIcon>📞</ListItemIcon>
                        <ListItemText
                          primary="Hotline"
                          secondary="1900-xxxx (24/7)"
                          primaryTypographyProps={{ fontWeight: 600 }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>📧</ListItemIcon>
                        <ListItemText
                          primary="Email"
                          secondary="support@hotel.com"
                          primaryTypographyProps={{ fontWeight: 600 }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>📍</ListItemIcon>
                        <ListItemText
                          primary="Địa chỉ"
                          secondary="123 Đường ABC, Quận XYZ, TP. HCM"
                          primaryTypographyProps={{ fontWeight: 600 }}
                        />
                      </ListItem>
                    </List>
                  </Paper>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button 
              onClick={() => setOpenDialog(false)} 
              size="large"
              sx={{ 
                fontWeight: 700,
                borderRadius: 2,
              }}
            >
              Đóng
            </Button>
            {selectedBooking?.Status === 'Pending' && (
              <Button
                variant="contained"
                color="error"
                size="large"
                onClick={() => {
                  handleCancelBooking(selectedBooking.BookingID);
                  setOpenDialog(false);
                }}
                sx={{ 
                  fontWeight: 700,
                  borderRadius: 2,
                }}
              >
                Hủy Đặt Phòng
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Container>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Booking List Component
const BookingList: React.FC<any> = ({ 
  bookings, 
  onViewDetail, 
  onCancel, 
  showCancel, 
  getDaysUntilCheckIn,
  getStatusColor,
  getStatusText,
}) => {
  if (bookings.length === 0) {
    return (
      <Paper 
        elevation={0}
        sx={{ 
          p: 6, 
          textAlign: 'center',
          borderRadius: 4,
          border: '1px solid #E5EAF0',
        }}
      >
        <HotelIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" gutterBottom fontWeight={700}>
          Không có đặt phòng nào
        </Typography>
      </Paper>
    );
  }

  return (
    <Grid container spacing={3}>
      {bookings.map((booking: Booking) => (
        <Grid item xs={12} md={6} lg={4} key={booking.BookingID}>
          <Card
            elevation={0}
            sx={{
              height: '100%',
              borderRadius: 4,
              border: '1px solid #E5EAF0',
              transition: 'all .3s',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: `0 20px 40px rgba(15,76,129,.18)`,
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                <Box>
                  <Typography variant="h6" color={PRIMARY} fontWeight={800}>
                    Phòng {booking.RoomNumber}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {booking.RoomType}
                  </Typography>
                </Box>
                <Chip
                  label={getStatusText(booking.Status)}
                  color={getStatusColor(booking.Status)}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <CalendarIcon fontSize="small" sx={{ color: PRIMARY }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Check-in
                      </Typography>
                      <Typography variant="body2" fontWeight={700}>
                        {new Date(booking.CheckInDate).toLocaleDateString('vi-VN')}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <CalendarIcon fontSize="small" sx={{ color: PRIMARY }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Check-out
                      </Typography>
                      <Typography variant="body2" fontWeight={700}>
                        {new Date(booking.CheckOutDate).toLocaleDateString('vi-VN')}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              <Box mt={2} p={2} bgcolor={BG_SOFT} borderRadius={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    Tổng tiền
                  </Typography>
                  <Typography variant="h6" color={PRIMARY} fontWeight={800}>
                    {(booking.TotalRoomCharge || booking.TotalPrice || 0).toLocaleString('vi-VN')} ₫
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" gap={1} mt={3}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<InfoIcon />}
                  onClick={() => onViewDetail(booking)}
                  sx={{
                    bgcolor: PRIMARY,
                    fontWeight: 700,
                    borderRadius: 2,
                    '&:hover': {
                      bgcolor: '#0a3a5f',
                    },
                  }}
                >
                  Chi Tiết
                </Button>
                {showCancel && booking.Status === 'Pending' && (
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    onClick={() => onCancel(booking.BookingID)}
                    sx={{
                      fontWeight: 700,
                      borderRadius: 2,
                    }}
                  >
                    Hủy
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default MyBookings;