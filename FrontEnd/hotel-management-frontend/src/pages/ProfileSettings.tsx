import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Divider,
  Avatar,
  Snackbar,
  Alert,
  CircularProgress,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  Cake as CakeIcon,
  CreditCard as CardIcon,
  Save as SaveIcon,
  ArrowBack,
  BookOnline,
  Person,
  Logout,
  Login,
  PersonAdd
} from '@mui/icons-material';
import CustomerHeader from '../components/CustomerHeader';
import { useAuth } from '../hooks/useAuth';
import Grid from '@mui/material/GridLegacy';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const PRIMARY = '#0F4C81';
const GOLD = '#C9A24D';
const BG_SOFT = '#F4F7FB';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const ProfileSettings: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [form, setForm] = useState({
    FullName: user?.FullName || '',
    Email: user?.Email || '',
    PhoneNumber: user?.PhoneNumber || '',
    Address: user?.Address || '',
    DateOfBirth: user?.DateOfBirth?.substring(0, 10) || '',
    IDCardNumber: user?.IDCardNumber || '',
  });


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

  useEffect(() => {
    if (!user) return;

    setForm({
      FullName: user.FullName || '',
      Email: user.Email || '',
      PhoneNumber: user.PhoneNumber || '',
      Address: user.Address || '',
      DateOfBirth: user.DateOfBirth?.substring(0, 10) || '',
      IDCardNumber: user.IDCardNumber || '',
    });

    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await axios.get(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const profile = response.data.user;

      setForm({
        FullName: profile?.FullName || user?.FullName || '',
        Email: profile?.Email || user?.Email || '',
        PhoneNumber: profile?.PhoneNumber || user?.PhoneNumber || '',
        Address: profile?.Address || user?.Address || '',
        DateOfBirth: profile?.DateOfBirth
          ? profile.DateOfBirth.substring(0, 10)
          : user?.DateOfBirth?.substring(0, 10) || '',
        IDCardNumber: profile?.IDCardNumber || user?.IDCardNumber || '',
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm(prev => ({
        ...prev,
        [field]: e.target.value,
      }));
    };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');

      await axios.put(
        `${API_URL}/accounts/${user?.AccountID}`,
        {
          FullName: form.FullName,
          Email: form.Email,
          PhoneNumber: form.PhoneNumber,
          Address: form.Address,
          DateOfBirth: form.DateOfBirth,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSnackbar({
        open: true,
        message: 'Cập nhật thông tin thành công!',
        severity: 'success',
      });

      await loadProfile();
    } catch (error: any) {
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          'Có lỗi xảy ra khi cập nhật thông tin',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box minHeight="100vh" bgcolor={BG_SOFT}>
        <CustomerHeader fullName={user?.FullName} onLogout={logout} />
        <Container sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress sx={{ color: PRIMARY }} />
          <Typography sx={{ mt: 2 }}>Đang tải thông tin...</Typography>
        </Container>
      </Box>
    );
  }

  return (
    <Box minHeight="100vh" bgcolor={BG_SOFT}>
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
                Thông tin cá nhân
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

      <Container sx={{ py: 5 }} maxWidth="md">
        <Paper
          elevation={0}
          sx={{ p: 4, borderRadius: 4, border: '1px solid #E5EAF0' }}
        >
          {/* HEADER */}
          <Box display="flex" alignItems="center" mb={4}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: PRIMARY,
                mr: 3,
                fontSize: '2rem',
                fontWeight: 800,
              }}
            >
              {form.FullName?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={800} color={PRIMARY}>
                Thông tin cá nhân
              </Typography>
              <Typography color="text.secondary" fontWeight={600}>
                Quản lý và cập nhật hồ sơ khách hàng
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ mb: 4 }} />

          {/* FORM */}
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <PersonIcon sx={{ color: PRIMARY }} />
                <Typography fontWeight={700}>Họ và tên</Typography>
              </Box>
              <TextField fullWidth value={form.FullName} onChange={handleChange('FullName')} />
            </Grid>

            <Grid item xs={12} md={6}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <EmailIcon sx={{ color: PRIMARY }} />
                <Typography fontWeight={700}>Email</Typography>
              </Box>
              <TextField fullWidth value={form.Email} onChange={handleChange('Email')} />
            </Grid>

            <Grid item xs={12} md={6}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <PhoneIcon sx={{ color: PRIMARY }} />
                <Typography fontWeight={700}>Số điện thoại</Typography>
              </Box>
              <TextField fullWidth value={form.PhoneNumber} onChange={handleChange('PhoneNumber')} />
            </Grid>

            <Grid item xs={12} md={6}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <CakeIcon sx={{ color: PRIMARY }} />
                <Typography fontWeight={700}>Ngày sinh</Typography>
              </Box>
              <TextField
                fullWidth
                type="date"
                value={form.DateOfBirth}
                onChange={handleChange('DateOfBirth')}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <CardIcon sx={{ color: PRIMARY }} />
                <Typography fontWeight={700}>CCCD/CMND</Typography>
              </Box>
              <TextField fullWidth value={form.IDCardNumber} disabled />
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <HomeIcon sx={{ color: PRIMARY }} />
                <Typography fontWeight={700}>Địa chỉ</Typography>
              </Box>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={form.Address}
                onChange={handleChange('Address')}
              />
            </Grid>
          </Grid>

          {/* ACTIONS */}
          <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
            <Button variant="outlined" onClick={loadProfile}>
              Hủy
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              startIcon={
                saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />
              }
              sx={{ bgcolor: GOLD, color: '#1E293B' }}
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* SNACKBAR */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfileSettings;
