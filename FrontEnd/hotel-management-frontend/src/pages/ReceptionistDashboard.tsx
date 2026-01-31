import React, { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Card,
  CardActionArea,
  Avatar,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Chip,
  Divider,
  Stack,
  LinearProgress,
} from '@mui/material';
import {
  CheckCircle as CheckInIcon,
  ExitToApp as CheckOutIcon,
  AddCircle as AddIcon,
  Hotel as HotelIcon,
  EventAvailable as EventIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import bookingService, { Booking } from '../services/bookingService';
import Grid from '@mui/material/GridLegacy';

const ReceptionistDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [todayBookings, setTodayBookings] = useState<Booking[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({
    waitingCheckIn: 0,
    currentlyStaying: 0,
    todayTotal: 0,
    upcomingTotal: 0,
  });

  useEffect(() => {
    fetchTodayBookings();
    fetchUpcomingBookings();
  }, []);

  const fetchTodayBookings = async () => {
    try {
      const data = await bookingService.getToday();
      setTodayBookings(data);
      
      // Calculate stats
      const waitingCheckIn = data.filter((b) => b.Status === 'Confirmed').length;
      const currentlyStaying = data.filter((b) => b.Status === 'CheckedIn').length;
      
      setStats((prev) => ({
        ...prev,
        waitingCheckIn,
        currentlyStaying,
        todayTotal: data.length,
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUpcomingBookings = async () => {
    try {
      const data = await bookingService.getUpcoming();
      setUpcomingBookings(data.slice(0, 5));
      setStats((prev) => ({
        ...prev,
        upcomingTotal: data.length,
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const quickActions = [
    {
      title: 'Check-in khách',
      description: 'Nhận phòng cho khách',
      icon: <CheckInIcon sx={{ fontSize: 40 }} />,
      path: '/receptionist/checkin',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#667eea',
    },
    {
      title: 'Check-out khách',
      description: 'Trả phòng & thanh toán',
      icon: <CheckOutIcon sx={{ fontSize: 40 }} />,
      path: '/receptionist/checkout',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      color: '#f093fb',
    },
    {
      title: 'Đặt phòng mới',
      description: 'Tạo booking mới',
      icon: <AddIcon sx={{ fontSize: 40 }} />,
      path: '/receptionist/create-booking',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      color: '#4facfe',
    },
    {
      title: 'Quản lý booking',
      description: 'Xem & cập nhật',
      icon: <EventIcon sx={{ fontSize: 40 }} />,
      path: '/receptionist/bookings',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      color: '#43e97b',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'CheckedIn':
        return 'info';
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
      case 'CheckedIn':
        return 'Đã nhận phòng';
      case 'CheckedOut':
        return 'Đã trả phòng';
      default:
        return status;
    }
  };

  return (
    <Box minHeight="100vh" sx={{ bgcolor: '#f8f9fb' }}>
      {/* HEADER */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Box
              sx={{
                p: 1.5,
                bgcolor: 'rgba(255,255,255,0.2)',
                borderRadius: 2,
                backdropFilter: 'blur(10px)',
              }}
            >
              <HotelIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} color="white">
                Hotel Management System
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Lễ tân - Receptionist
              </Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <Box textAlign="right">
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Xin chào
              </Typography>
              <Typography fontWeight={600} color="white">
                {user?.FullName}
              </Typography>
            </Box>
            <Avatar
              sx={{
                bgcolor: 'white',
                color: 'primary.main',
                width: 44,
                height: 44,
                fontWeight: 700,
              }}
            >
              {user?.FullName?.charAt(0)}
            </Avatar>
            <Button
              size="small"
              variant="contained"
              onClick={logout}
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                backdropFilter: 'blur(10px)',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.3)',
                },
              }}
            >
              Đăng xuất
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* WELCOME SECTION */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background:
                'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)',
              pointerEvents: 'none',
            },
          }}
        >
          <Box position="relative" zIndex={1}>
            <Typography variant="h3" fontWeight={700} gutterBottom>
              👋 Chào mừng trở lại!
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.95 }}>
              Hôm nay có <strong>{stats.todayTotal}</strong> booking cần xử lý •{' '}
              <strong>{stats.waitingCheckIn}</strong> chờ check-in
            </Typography>
          </Box>
        </Paper>

        {/* STATISTICS CARDS */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                },
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    borderRadius: 2,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <CheckInIcon sx={{ fontSize: 28 }} />
                </Box>
                <TrendingIcon sx={{ fontSize: 24, opacity: 0.7 }} />
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {stats.waitingCheckIn}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                Chờ check-in
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                color: 'white',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                },
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    borderRadius: 2,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <HotelIcon sx={{ fontSize: 28 }} />
                </Box>
                <TrendingIcon sx={{ fontSize: 24, opacity: 0.7 }} />
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {stats.currentlyStaying}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                Đang lưu trú
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                },
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    borderRadius: 2,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <ScheduleIcon sx={{ fontSize: 28 }} />
                </Box>
                <TrendingIcon sx={{ fontSize: 24, opacity: 0.7 }} />
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {stats.todayTotal}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                Booking hôm nay
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                color: 'white',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                },
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    borderRadius: 2,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <EventIcon sx={{ fontSize: 28 }} />
                </Box>
                <TrendingIcon sx={{ fontSize: 24, opacity: 0.7 }} />
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {stats.upcomingTotal}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                Booking sắp tới
              </Typography>
            </Card>
          </Grid>
        </Grid>

        {/* QUICK ACTIONS */}
        <Typography variant="h5" fontWeight={700} mb={3}>
          ⚡ Thao tác nhanh
        </Typography>

        <Grid container spacing={3} mb={4}>
          {quickActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  overflow: 'hidden',
                  transition: 'all 0.3s',
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                    borderColor: action.color,
                  },
                }}
              >
                <CardActionArea
                  sx={{ height: '100%', p: 3 }}
                  onClick={() => navigate(action.path)}
                >
                  <Box textAlign="center">
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        mx: 'auto',
                        mb: 2,
                        borderRadius: 3,
                        background: action.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                      }}
                    >
                      {action.icon}
                    </Box>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      {action.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {action.description}
                    </Typography>
                  </Box>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* BOOKINGS */}
        <Grid container spacing={3}>
          {/* TODAY */}
          <Grid item xs={12} lg={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      p: 1,
                      bgcolor: 'primary.light',
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <ScheduleIcon color="primary" />
                  </Box>
                  <Typography variant="h6" fontWeight={700}>
                    Đặt phòng hôm nay
                  </Typography>
                </Box>
                <Chip label={todayBookings.length} color="primary" />
              </Box>
              <Divider sx={{ mb: 2 }} />

              {todayBookings.length === 0 ? (
                <Box textAlign="center" py={6}>
                  <HotelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2, opacity: 0.3 }} />
                  <Typography color="text.secondary">Không có booking hôm nay</Typography>
                </Box>
              ) : (
                <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {todayBookings.slice(0, 5).map((b) => (
                    <ListItem
                      key={b.BookingID}
                      sx={{
                        mb: 1.5,
                        borderRadius: 2,
                        bgcolor: '#fafafa',
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: '#f5f5f5',
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <PersonIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" gap={1} alignItems="center" mb={0.5}>
                            <Typography fontWeight={700}>Phòng {b.RoomNumber}</Typography>
                            <Chip
                              size="small"
                              label={getStatusText(b.Status)}
                              color={getStatusColor(b.Status)}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {b.CustomerName} • {b.CustomerPhone}
                            </Typography>
                            {/* <Typography variant="caption" color="primary.main" fontWeight={600}>
                              {b.TotalRoomCharge.toLocaleString('vi-VN')}₫
                            </Typography> */}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}

              {todayBookings.length > 5 && (
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate('/receptionist/bookings')}
                  sx={{ mt: 2 }}
                >
                  Xem tất cả ({todayBookings.length})
                </Button>
              )}
            </Paper>
          </Grid>

          {/* UPCOMING */}
          <Grid item xs={12} lg={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      p: 1,
                      bgcolor: 'success.light',
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <EventIcon color="success" />
                  </Box>
                  <Typography variant="h6" fontWeight={700}>
                    Đặt phòng sắp tới
                  </Typography>
                </Box>
                <Chip label={upcomingBookings.length} color="success" />
              </Box>
              <Divider sx={{ mb: 2 }} />

              {upcomingBookings.length === 0 ? (
                <Box textAlign="center" py={6}>
                  <EventIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2, opacity: 0.3 }} />
                  <Typography color="text.secondary">Không có booking sắp tới</Typography>
                </Box>
              ) : (
                <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {upcomingBookings.map((b) => (
                    <ListItem
                      key={b.BookingID}
                      sx={{
                        mb: 1.5,
                        borderRadius: 2,
                        bgcolor: '#fafafa',
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: '#f5f5f5',
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                          <EventIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography fontWeight={700} gutterBottom>
                            Phòng {b.RoomNumber} • {b.CustomerName}
                          </Typography>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Check-in:{' '}
                              {new Date(b.CheckInDate).toLocaleDateString('vi-VN')}
                            </Typography>
                            {/* <Typography variant="caption" color="primary.main" fontWeight={600}>
                              {b.TotalRoomCharge.toLocaleString('vi-VN')}₫
                            </Typography> */}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}

              {upcomingBookings.length > 5 && (
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate('/receptionist/bookings')}
                  sx={{ mt: 2 }}
                >
                  Xem tất cả ({stats.upcomingTotal})
                </Button>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default ReceptionistDashboard;