import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent,
  AppBar,
  Toolbar,
  Fade,
  Paper,
  Chip,
  Divider,
  Menu,
  MenuItem,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  ArrowForward,
  Phone,
  Email,
  LocationOn,
  Wifi,
  Restaurant,
  LocalParking,
  Pool,
  Spa,
  AirportShuttle,
  Login,
  PersonAdd,
  TwoWheeler,
  LocalBar,
  Nightlife,
  AccountCircle,
  Logout,
  BookOnline,
  Person,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Grid from '@mui/material/GridLegacy';

const PRIMARY = '#0F4C81';
const GOLD = '#C9A24D';
const BG_SOFT = '#F4F7FB';

const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  console.log(user)
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLoginClick = () => {
    console.log('Login button clicked');
    navigate('/login');
  };

  const handleRegisterClick = () => {
    console.log('Register button clicked');
    navigate('/register');
  };

  const handleRoomsClick = () => {
    console.log('Rooms button clicked');
    navigate('/rooms');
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

  const roomTypes = [
    {
      title: 'Phòng Đơn Tiêu Chuẩn',
      price: '500.000',
      image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
      description: '1 giường đơn, 20m²',
      features: ['1 người', 'WiFi miễn phí', 'Điều hòa'],
    },
    {
      title: 'Phòng Đôi Tiêu Chuẩn',
      price: '700.000',
      image: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800',
      description: '1 giường đôi, 25m²',
      features: ['2 người', 'WiFi miễn phí', 'TV LCD'],
    },
    {
      title: 'Phòng Đôi Cao Cấp',
      price: '1.000.000',
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      description: 'View đẹp, 30m²',
      features: ['2 người', 'View thành phố', 'Minibar'],
    },
    {
      title: 'Phòng Gia Đình',
      price: '1.500.000',
      image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800',
      description: '2 giường đôi, 45m²',
      features: ['4 người', 'Phòng rộng', 'Sofa'],
    },
    {
      title: 'Phòng VIP',
      price: '2.500.000',
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      description: 'Jacuzzi, ban công, 60m²',
      features: ['Jacuzzi', 'Ban công', 'View đẹp'],
    },
  ];

  const services = [
    { icon: <Restaurant sx={{ fontSize: 40, color: PRIMARY }} />, title: 'Ăn Sáng Buffet', desc: '150.000 VNĐ/phần' },
    { icon: <Spa sx={{ fontSize: 40, color: PRIMARY }} />, title: 'Spa Trọn Gói', desc: '800.000 VNĐ/gói' },
    { icon: <AirportShuttle sx={{ fontSize: 40, color: PRIMARY }} />, title: 'Đưa Đón Sân Bay', desc: '500.000 VNĐ/lượt' },
    { icon: <TwoWheeler sx={{ fontSize: 40, color: PRIMARY }} />, title: 'Thuê Xe Máy', desc: '150.000 VNĐ/ngày' },
    { icon: <LocalBar sx={{ fontSize: 40, color: PRIMARY }} />, title: 'Minibar', desc: '100.000 VNĐ' },
    { icon: <Nightlife sx={{ fontSize: 40, color: PRIMARY }} />, title: 'Ăn Tối Set Menu', desc: '250.000 VNĐ' },
  ];

  const amenities = [
    { icon: <Wifi />, label: 'WiFi Miễn Phí' },
    { icon: <Restaurant />, label: 'Nhà Hàng' },
    { icon: <LocalParking />, label: 'Đỗ Xe Miễn Phí' },
    { icon: <Pool />, label: 'Hồ Bơi' },
    { icon: <Spa />, label: 'Spa & Massage' },
    { icon: <AirportShuttle />, label: 'Đưa Đón Sân Bay' },
  ];

  return (
    <Box>
      {/* Header */}
      <AppBar
        position="fixed"
        elevation={scrolled ? 6 : 0}
        sx={{
          bgcolor: scrolled ? 'rgba(15,76,129,0.95)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          transition: 'all .3s',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h5" fontWeight={800} color="white">
            🏨 LUXURY HOTEL
          </Typography>
          
          {/* Conditional rendering based on authentication */}
          {isAuthenticated && user ? (
            // Logged-in user menu
            <Box display="flex" alignItems="center" gap={2}>
              <Typography color="white" fontWeight={600}>
                Xin chào, {user.FullName}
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
            // Guest user buttons
            <Box display="flex" gap={2}>
              <Button 
                color="inherit" 
                startIcon={<Login />} 
                onClick={handleLoginClick}
                sx={{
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
                onClick={handleRegisterClick}
                sx={{
                  bgcolor: 'white',
                  color: PRIMARY,
                  fontWeight: 700,
                  '&:hover': { 
                    bgcolor: '#f1f1f1',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all .2s',
                }}
              >
                Đăng Ký
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Hero */}
      <Box
        sx={{
          height: '100vh',
          backgroundImage: 'url(https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(0,0,0,.45)',
          },
        }}
      >
        <Container sx={{ position: 'relative', zIndex: 1 }}>
          <Fade in timeout={1000}>
            <Box textAlign="center" color="white">
              <Typography variant="h2" fontWeight={900} gutterBottom>
                Trải Nghiệm Sang Trọng
              </Typography>
              <Typography variant="h6" sx={{ mb: 5, opacity: 0.9 }}>
                Khách sạn 5 sao với dịch vụ đẳng cấp quốc tế
              </Typography>
              <Button
                variant="contained"
                endIcon={<ArrowForward />}
                onClick={handleRoomsClick}
                sx={{
                  px: 5,
                  py: 2,
                  borderRadius: 999,
                  fontWeight: 800,
                  bgcolor: GOLD,
                  color: '#1E293B',
                  fontSize: '1.1rem',
                  '&:hover': {
                    bgcolor: '#B8933E',
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(201,162,77,0.4)',
                  },
                  transition: 'all .3s',
                }}
              >
                Khám Phá Phòng
              </Button>
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Rooms */}
      <Container sx={{ py: 10 }}>
        <Typography variant="h3" fontWeight={800} textAlign="center" color={PRIMARY} gutterBottom>
          Các Loại Phòng
        </Typography>
        <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          Lựa chọn hoàn hảo cho kỳ nghỉ của bạn
        </Typography>

        <Grid container spacing={4}>
          {roomTypes.map((room, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: '1px solid #E5EAF0',
                  transition: 'all .3s',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    transform: 'translateY(-10px)',
                    boxShadow: '0 20px 40px rgba(15,76,129,.18)',
                  },
                }}
              >
                <CardMedia component="img" height="240" image={room.image} />
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight={700} color={PRIMARY}>
                    {room.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    {room.description}
                  </Typography>

                  <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
                    {room.features.map((f, i) => (
                      <Chip
                        key={i}
                        label={f}
                        size="small"
                        sx={{ bgcolor: '#F0F4F8', color: PRIMARY, fontWeight: 600 }}
                      />
                    ))}
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box display="flex" justifyContent="space-between" alignItems="center" mt="auto">
                    <Typography variant="h6" fontWeight={800} color={PRIMARY}>
                      {room.price} ₫ / đêm
                    </Typography>
                    <Button 
                      variant="contained" 
                      sx={{ 
                        bgcolor: PRIMARY,
                        fontWeight: 700,
                        '&:hover': {
                          bgcolor: '#0a3a5f',
                        }
                      }} 
                      onClick={handleRoomsClick}
                    >
                      Đặt Ngay
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Services */}
      <Box sx={{ bgcolor: BG_SOFT, py: 10 }}>
        <Container>
          <Typography variant="h3" fontWeight={800} textAlign="center" color={PRIMARY} gutterBottom>
            Dịch Vụ Đẳng Cấp
          </Typography>
          <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
            Trải nghiệm những dịch vụ tốt nhất
          </Typography>

          <Grid container spacing={4}>
            {services.map((s, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Paper
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 4,
                    transition: 'all .3s',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 12px 24px rgba(0,0,0,.15)',
                    },
                  }}
                >
                  {s.icon}
                  <Typography fontWeight={700} mt={2}>
                    {s.title}
                  </Typography>
                  <Typography color="text.secondary">{s.desc}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Amenities */}
      <Container sx={{ py: 10 }}>
        <Typography variant="h3" fontWeight={800} textAlign="center" color={PRIMARY} gutterBottom>
          Tiện Nghi Khách Sạn
        </Typography>
        <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          Mọi thứ bạn cần cho kỳ nghỉ hoàn hảo
        </Typography>

        <Grid container spacing={2} justifyContent="center">
          {amenities.map((a, i) => (
            <Grid item key={i}>
              <Chip
                icon={a.icon}
                label={a.label}
                sx={{
                  px: 2,
                  py: 1.5,
                  borderRadius: 3,
                  bgcolor: 'white',
                  border: '1px solid #E5EAF0',
                  color: PRIMARY,
                  fontWeight: 600,
                }}
              />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${PRIMARY}, #1E6FB8)`,
          color: 'white',
          py: 10,
          textAlign: 'center',
        }}
      >
        <Container>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            Sẵn Sàng Đặt Phòng?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            {isAuthenticated 
              ? 'Khám phá các phòng trống và đặt ngay hôm nay'
              : 'Đăng nhập hoặc đăng ký để trải nghiệm dịch vụ tốt nhất'
            }
          </Typography>

          <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
            <Button
              variant="contained"
              onClick={handleRoomsClick}
              sx={{
                bgcolor: 'white',
                color: PRIMARY,
                fontWeight: 700,
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                '&:hover': {
                  bgcolor: '#f5f5f5',
                  transform: 'translateY(-2px)',
                }
              }}
            >
              Xem Phòng Trống
            </Button>
            {!isAuthenticated && (
              <Button
                variant="outlined"
                onClick={handleLoginClick}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  fontWeight: 700,
                  px: 4,
                  py: 1.5,
                  fontSize: '1rem',
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                    transform: 'translateY(-2px)',
                  }
                }}
              >
                Đăng Nhập Ngay
              </Button>
            )}
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#0B1F33', color: '#E5EAF0', py: 6 }}>
        <Container>
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Typography fontWeight={700} gutterBottom>Liên Hệ</Typography>
              <Typography>1900-xxxx (24/7)</Typography>
              <Typography>booking@luxuryhotel.com</Typography>
              <Typography>123 Đường ABC, Quận 1, TP.HCM</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography fontWeight={700} gutterBottom>Giờ Hoạt Động</Typography>
              <Typography>Lễ tân: 24/7</Typography>
              <Typography>Check-in: 14:00</Typography>
              <Typography>Check-out: 12:00</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography fontWeight={700} gutterBottom>Theo Dõi Chúng Tôi</Typography>
              <Typography>Facebook | Instagram | Twitter</Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3, bgcolor: 'rgba(255,255,255,.2)' }} />

          <Typography align="center" variant="body2">
            © 2026 Luxury Hotel. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default WelcomePage;