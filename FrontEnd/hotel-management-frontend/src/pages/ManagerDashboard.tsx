import React, { useState, useEffect } from 'react';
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
  Chip,
  Divider,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  People as PeopleIcon,
  Hotel as HotelIcon,
  Assessment as AssessmentIcon,
  AttachMoney as MoneyIcon,
  Receipt as ReceiptIcon,
  EventAvailable as EventIcon,
  PersonAdd as PersonAddIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  Build as BuildIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import reportService from '../services/reportService';

const ManagerDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  console.log('Authenticated user in ManagerDashboard:', user);
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const data = await reportService.getRevenue();
      setStats(data);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Quản Lý Tài Khoản',
      description: 'Quản lý nhân viên & khách hàng',
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      path: '/manager/accounts',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#667eea',
    },
    {
      title: 'Quản Lý Nhân Viên',
      description: 'Quản lý thông tin nhân viên',
      icon: <PersonAddIcon sx={{ fontSize: 40 }} />,
      path: '/manager/employees',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      color: '#f093fb',
    },
    {
      title: 'Quản Lý Phòng',
      description: 'Quản lý và cập nhật thông tin phòng',
      icon: <HotelIcon sx={{ fontSize: 40 }} />,
      path: '/manager/rooms',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      color: '#4facfe',
    },
    {
      title: 'Loại Phòng',
      description: 'Quản lý loại phòng & giá',
      icon: <BusinessIcon sx={{ fontSize: 40 }} />,
      path: '/manager/room-types',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      color: '#43e97b',
    },
    {
      title: 'Quản Lý Đặt Phòng',
      description: 'Xem và quản lý tất cả đặt phòng',
      icon: <EventIcon sx={{ fontSize: 40 }} />,
      path: '/manager/bookings',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      color: '#fa709a',
    },
    {
      title: 'Báo Cáo Doanh Thu',
      description: 'Xem thống kê và báo cáo chi tiết',
      icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
      path: '/manager/reports',
      gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      color: '#30cfd0',
    },
  ];

  const StatCard = ({ title, value, icon, color, subtitle, trend }: any) => (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.3s',
        position: 'relative',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
          borderColor: color,
        },
      }}
    >
      <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box flex={1}>
            <Typography variant="body2" color="text.secondary" gutterBottom fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700} color={color} mb={0.5}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
            {trend && (
              <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                {trend.isUp ? (
                  <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
                ) : (
                  <TrendingDownIcon sx={{ fontSize: 16, color: 'error.main' }} />
                )}
                <Typography
                  variant="caption"
                  color={trend.isUp ? 'success.main' : 'error.main'}
                  fontWeight={600}
                >
                  {trend.value}
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: `${color}15`,
              color: color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </Box>
    </Card>
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const calculateOccupancyRate = () => {
    if (!stats) return 0;
    const total = stats.rooms.TotalRooms;
    const occupied = stats.rooms.OccupiedRooms;
    return total > 0 ? ((occupied / total) * 100).toFixed(1) : 0;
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
                Quản lý - Manager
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
            },
          }}
        >
          <Box position="relative" zIndex={1} display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h4" gutterBottom fontWeight={700}>
                Chào mừng trở lại, {user?.FullName}! 👋
              </Typography>
            </Box>
            <Tooltip title="Làm mới dữ liệu">
              <IconButton
                onClick={fetchDashboardStats}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.3)',
                  },
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.8, mt: 2, display: 'block' }}>
            Cập nhật lần cuối: {lastUpdate.toLocaleTimeString('vi-VN')}
          </Typography>
        </Paper>

        {/* STATISTICS CARDS */}
        {loading ? (
          <Box mb={4}>
            <LinearProgress />
          </Box>
        ) : (
          stats && (
            <>
              <Grid container spacing={3}>
                <Grid xs={12} sm={6} md={3}>
                  <StatCard
                    title="Tổng Doanh Thu"
                    value={formatCurrency(stats.revenue.TotalRevenue || 0)}
                    subtitle="Đã thanh toán"
                    icon={<MoneyIcon sx={{ fontSize: 28 }} />}
                    color="#2e7d32"
                  />
                </Grid>
                <Grid xs={12} sm={6} md={3}>
                  <StatCard
                    title="Tổng Đặt Phòng"
                    value={stats.bookings.TotalBookings}
                    subtitle="Tất cả các booking"
                    icon={<EventIcon sx={{ fontSize: 28 }} />}
                    color="#1976d2"
                  />
                </Grid>
                <Grid xs={12} sm={6} md={3}>
                  <StatCard
                    title="Hóa Đơn Chưa Thu"
                    value={stats.revenue.UnpaidInvoices}
                    subtitle={formatCurrency(stats.revenue.UnpaidAmount || 0)}
                    icon={<ReceiptIcon sx={{ fontSize: 28 }} />}
                    color="#ed6c02"
                  />
                </Grid>
                <Grid xs={12} sm={6} md={3}>
                  <StatCard
                    title="Tỷ Lệ Lấp Đầy"
                    value={`${calculateOccupancyRate()}%`}
                    subtitle={`${stats.rooms.OccupiedRooms}/${stats.rooms.TotalRooms} phòng`}
                    icon={<HotelIcon sx={{ fontSize: 28 }} />}
                    color="#9c27b0"
                  />
                </Grid>
              </Grid>

              {/* DETAILED STATS */}
              <Grid container spacing={3}>
                {/* BOOKING STATUS */}                
                <Grid xs={12} md={6}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: 'divider',
                      height: '100%',
                    }}
                  >
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      Trạng Thái Đặt Phòng
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Box display="flex" flexDirection="column" gap={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <ScheduleIcon sx={{ color: 'warning.main', fontSize: 20 }} />
                          <Typography variant="body2">Chờ xác nhận</Typography>
                        </Box>
                        <Chip
                          label={stats.bookings.PendingBookings}
                          color="warning"
                          size="small"
                        />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <CheckCircleIcon sx={{ color: 'success.main', fontSize: 20 }} />
                          <Typography variant="body2">Đã xác nhận</Typography>
                        </Box>
                        <Chip
                          label={stats.bookings.ConfirmedBookings}
                          color="success"
                          size="small"
                        />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <HotelIcon sx={{ color: 'info.main', fontSize: 20 }} />
                          <Typography variant="body2">Đang ở</Typography>
                        </Box>
                        <Chip
                          label={stats.bookings.CheckedInBookings}
                          color="info"
                          size="small"
                        />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <CheckCircleIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                          <Typography variant="body2">Đã trả phòng</Typography>
                        </Box>
                        <Chip
                          label={stats.bookings.CheckedOutBookings}
                          color="primary"
                          size="small"
                        />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <CancelIcon sx={{ color: 'error.main', fontSize: 20 }} />
                          <Typography variant="body2">Đã hủy</Typography>
                        </Box>
                        <Chip
                          label={stats.bookings.CancelledBookings}
                          color="error"
                          size="small"
                        />
                      </Box>
                    </Box>
                  </Paper>
                </Grid>

                {/* ROOM STATUS */}
                <Grid xs={12} md={6}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: 'divider',
                      height: '100%',
                    }}
                  >
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      Tình Trạng Phòng
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Box display="flex" flexDirection="column" gap={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <CheckCircleIcon sx={{ color: 'success.main', fontSize: 20 }} />
                          <Typography variant="body2">Phòng trống</Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Typography variant="h6" fontWeight={700} color="success.main">
                            {stats.rooms.AvailableRooms}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({((stats.rooms.AvailableRooms / stats.rooms.TotalRooms) * 100).toFixed(0)}%)
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <HotelIcon sx={{ color: 'info.main', fontSize: 20 }} />
                          <Typography variant="body2">Đã đặt</Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Typography variant="h6" fontWeight={700} color="info.main">
                            {stats.rooms.OccupiedRooms}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({((stats.rooms.OccupiedRooms / stats.rooms.TotalRooms) * 100).toFixed(0)}%)
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={1}>
                          <BuildIcon sx={{ color: 'warning.main', fontSize: 20 }} />
                          <Typography variant="body2">Bảo trì</Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Typography variant="h6" fontWeight={700} color="warning.main">
                            {stats.rooms.MaintenanceRooms}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({((stats.rooms.MaintenanceRooms / stats.rooms.TotalRooms) * 100).toFixed(0)}%)
                          </Typography>
                        </Box>
                      </Box>
                      <Divider />
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" fontWeight={600}>
                          Tổng số phòng
                        </Typography>
                        <Typography variant="h6" fontWeight={700}>
                          {stats.rooms.TotalRooms}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              {/* REVENUE SUMMARY */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  mb: 4,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Tóm Tắt Doanh Thu
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={3}>
                  <Grid xs={12} sm={6} md={3}>
                    <Box textAlign="center" p={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Tổng hóa đơn
                      </Typography>
                      <Typography variant="h4" fontWeight={700} color="primary.main">
                        {stats.revenue.TotalInvoices}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid xs={12} sm={6} md={3}>
                    <Box textAlign="center" p={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Đã thanh toán
                      </Typography>
                      <Typography variant="h4" fontWeight={700} color="success.main">
                        {stats.revenue.PaidInvoices}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid xs={12} sm={6} md={3}>
                    <Box textAlign="center" p={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Chưa thanh toán
                      </Typography>
                      <Typography variant="h4" fontWeight={700} color="warning.main">
                        {stats.revenue.UnpaidInvoices}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid xs={12} sm={6} md={3}>
                    <Box textAlign="center" p={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Giá trị trung bình
                      </Typography>
                      <Typography variant="h5" fontWeight={700} color="info.main">
                        {formatCurrency(
                          stats.revenue.TotalInvoices > 0
                            ? stats.revenue.TotalRevenue / stats.revenue.TotalInvoices
                            : 0
                        )}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </>
          )
        )}

        {/* QUICK ACTIONS */}
        <Typography variant="h5" gutterBottom fontWeight={700} sx={{ mb: 3 }}>
          Chức Năng Quản Lý
        </Typography>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          {quickActions.map((action, index) => (
            <Grid xs={12} sm={6} md={4} lg={4} key={index}>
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
      </Container>
    </Box>
  );
};

export default ManagerDashboard;