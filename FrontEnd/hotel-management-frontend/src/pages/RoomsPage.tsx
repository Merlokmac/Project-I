import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardMedia,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Divider,
  InputAdornment,
  Slider,
  Stack,
  Alert,
  CircularProgress,
  Snackbar,
  List,
  ListItem,
  Radio,
  RadioGroup,
  FormControlLabel,
  AppBar,
  Toolbar,
  Menu,
  Avatar,
  IconButton,
} from '@mui/material';

import {
  Search as SearchIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarIcon,
  Hotel as HotelIcon,
  Wifi as WifiIcon,
  Restaurant as RestaurantIcon,
  LocalParking as ParkingIcon,
  Pool as PoolIcon,
  FitnessCenter as GymIcon,
  Spa as SpaIcon,
  Star as StarIcon,
  Bed as BedIcon,
  CheckCircle as CheckCircleIcon,
  FilterList as FilterIcon,
  Info as InfoIcon,
  ArrowBack,
  Login,
  PersonAdd,
  AccountCircle,
  Logout,
  BookOnline,
  Person,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';
import Grid from '@mui/material/GridLegacy';

const API_URL = "http://localhost:8000/api";
const PRIMARY = '#0F4C81';
const GOLD = '#C9A24D';
const BG_SOFT = '#F4F7FB';

interface RoomType {
  RoomTypeID: number;
  TypeName: string;
  BasePrice: number;
  Capacity: number;
  Description: string;
  ImageURL: string;
  TotalRooms: number;
  AvailableRooms: number;
}

interface Room {
  RoomID: number;
  RoomNumber: string;
  FloorNumber: number;
  Status: string;
  Description: string;
}

const RoomsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [allRoomTypes, setAllRoomTypes] = useState<RoomType[]>([]);
  const [filteredRoomTypes, setFilteredRoomTypes] = useState<RoomType[]>([]);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [openBookingDialog, setOpenBookingDialog] = useState(false);
  const [sortBy, setSortBy] = useState('price');
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info',
  });

  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Get tomorrow's date
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Search filters with default dates
  const [searchParams, setSearchParams] = useState({
    checkInDate: getTodayDate(),
    checkOutDate: getTomorrowDate(),
    guests: 1,
    roomTypeId: '',
    minPrice: 0,
    maxPrice: 3000000,
  });

  useEffect(() => {
    fetchRoomTypes();
  }, []);

  useEffect(() => {
    filterRoomTypes();
  }, [roomTypes, searchParams, sortBy]);

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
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

  const fetchRoomTypes = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/room-types`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setAllRoomTypes(response.data);
      setRoomTypes(response.data);
    } catch (error: any) {
      console.error('Error fetching room types:', error);
      setError('Không thể tải danh sách phòng. Vui lòng thử lại.');
      showSnackbar('Không thể tải danh sách phòng', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterRoomTypes = () => {
    let filtered = [...roomTypes];

    if (searchParams.roomTypeId) {
      filtered = filtered.filter(roomType => 
        roomType.RoomTypeID.toString() === searchParams.roomTypeId
      );
    }

    if (searchParams.guests > 0) {
      filtered = filtered.filter(roomType => roomType.Capacity >= searchParams.guests);
    }

    filtered = filtered.filter(
      roomType => roomType.BasePrice >= searchParams.minPrice && roomType.BasePrice <= searchParams.maxPrice
    );

    filtered = filtered.filter(roomType => roomType.AvailableRooms > 0);

    if (sortBy === 'price') {
      filtered.sort((a, b) => a.BasePrice - b.BasePrice);
    } else if (sortBy === '-price') {
      filtered.sort((a, b) => b.BasePrice - a.BasePrice);
    } else if (sortBy === 'capacity') {
      filtered.sort((a, b) => b.Capacity - a.Capacity);
    } else if (sortBy === 'availability') {
      filtered.sort((a, b) => b.AvailableRooms - a.AvailableRooms);
    }

    setFilteredRoomTypes(filtered);
  };

  const handleSearch = () => {
    filterRoomTypes();
  };

  const handleResetFilters = () => {
    setSearchParams({
      checkInDate: getTodayDate(),
      checkOutDate: getTomorrowDate(),
      guests: 1,
      roomTypeId: '',
      minPrice: 0,
      maxPrice: 3000000,
    });
    fetchRoomTypes();
  };

  const fetchAvailableRooms = async (roomTypeId: number) => {
    try {
      const token = localStorage.getItem('token');
      
      if (!searchParams.checkInDate || !searchParams.checkOutDate) {
        const response = await axios.get(`${API_URL}/rooms/by-type/${roomTypeId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        const available = response.data.filter((room: Room) => room.Status === 'Available');
        setAvailableRooms(available);
        if (available.length > 0) {
          setSelectedRoom(available[0]);
        }
      } else {
        const response = await axios.get(
          `${API_URL}/rooms/available?checkInDate=${searchParams.checkInDate}&checkOutDate=${searchParams.checkOutDate}&roomTypeId=${roomTypeId}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        setAvailableRooms(response.data);
        if (response.data.length > 0) {
          setSelectedRoom(response.data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching available rooms:', error);
      setAvailableRooms([]);
      setSelectedRoom(null);
      showSnackbar('Không thể tải danh sách phòng trống', 'error');
    }
  };

  const handleOpenBooking = async (roomType: RoomType) => {
    // Check if user is logged in
    if (!isAuthenticated) {
      showSnackbar('Vui lòng đăng nhập để đặt phòng', 'warning');
      navigate('/login', { 
        state: { 
          from: '/rooms',
          message: 'Vui lòng đăng nhập để đặt phòng'
        } 
      });
      return;
    }

    setSelectedRoomType(roomType);
    setSpecialRequests('');
    await fetchAvailableRooms(roomType.RoomTypeID);
    setOpenBookingDialog(true);
  };

  const handleCloseBooking = () => {
    setOpenBookingDialog(false);
    setSelectedRoomType(null);
    setAvailableRooms([]);
    setSelectedRoom(null);
    setSpecialRequests('');
  };

  const calculateNights = () => {
    if (!searchParams.checkInDate || !searchParams.checkOutDate) return 0;
    const checkIn = new Date(searchParams.checkInDate);
    const checkOut = new Date(searchParams.checkOutDate);
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateTotalPrice = () => {
    if (!selectedRoomType) return 0;
    return selectedRoomType.BasePrice * calculateNights();
  };

  const handleBooking = async () => {
    if (!selectedRoom || !selectedRoomType) {
      showSnackbar('Vui lòng chọn phòng', 'warning');
      return;
    }

    if (!searchParams.checkInDate || !searchParams.checkOutDate) {
      showSnackbar('Vui lòng chọn ngày nhận và trả phòng', 'warning');
      return;
    }

    // Validate check-out date is after check-in date
    if (new Date(searchParams.checkOutDate) <= new Date(searchParams.checkInDate)) {
      showSnackbar('Ngày trả phòng phải sau ngày nhận phòng', 'warning');
      return;
    }

    if (!user || !user.CustomerID) {
      showSnackbar('Không tìm thấy thông tin khách hàng', 'error');
      return;
    }

    try {
      setBookingLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        showSnackbar('Vui lòng đăng nhập để đặt phòng', 'error');
        navigate('/login');
        return;
      }

      const bookingData = {
        RoomID: selectedRoom.RoomID,
        CustomerID: user.CustomerID,
        CheckInDate: searchParams.checkInDate,
        CheckOutDate: searchParams.checkOutDate,
        NumberOfGuests: searchParams.guests,
        SpecialRequests: specialRequests || null,
      };

      console.log('Sending booking data:', bookingData);

      const response = await axios.post(`${API_URL}/bookings`, bookingData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Booking response:', response.data);

      showSnackbar('Đặt phòng thành công! Mã đặt phòng: ' + response.data.BookingID, 'success');
      handleCloseBooking();
      
      // Refresh room list after 1 second
      setTimeout(() => {
        fetchRoomTypes();
      }, 1000);

    } catch (error: any) {
      console.error('Error creating booking:', error);
      const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra khi đặt phòng';
      showSnackbar(errorMessage, 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const getRoomImage = (typeName: string, imageURL: string) => {
    if (imageURL && imageURL !== '') return imageURL;
    
    if (typeName.includes('Đơn')) {
      return 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800';
    } else if (typeName.includes('Đôi') && typeName.includes('Cao Cấp')) {
      return 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800';
    } else if (typeName.includes('Gia Đình')) {
      return 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800';
    } else if (typeName.includes('VIP')) {
      return 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800';
    } else {
      return 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress size={60} sx={{ color: PRIMARY }} />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: BG_SOFT, minHeight: '100vh' }}>
      {/* Header */}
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
              🏨 Tìm Kiếm & Đặt Phòng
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

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Search Section */}
        <Paper 
          elevation={0} 
          sx={{ 
            p: 4, 
            mb: 4, 
            borderRadius: 4,
            border: '1px solid #E5EAF0',
          }}
        >
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <SearchIcon sx={{ fontSize: 32, color: PRIMARY }} />
            <Typography variant="h5" fontWeight={800} color={PRIMARY}>
              Tìm Phòng Phù Hợp
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={3}>
              <TextField
                fullWidth
                label="Ngày nhận phòng"
                type="date"
                value={searchParams.checkInDate}
                onChange={(e) => setSearchParams({ ...searchParams, checkInDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  min: getTodayDate(),
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon sx={{ color: PRIMARY }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <TextField
                fullWidth
                label="Ngày trả phòng"
                type="date"
                value={searchParams.checkOutDate}
                onChange={(e) => setSearchParams({ ...searchParams, checkOutDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  min: searchParams.checkInDate || getTodayDate(),
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon sx={{ color: PRIMARY }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={6} lg={2}>
              <FormControl fullWidth>
                <InputLabel>Số khách</InputLabel>
                <Select
                  value={searchParams.guests}
                  label="Số khách"
                  onChange={(e) => setSearchParams({ ...searchParams, guests: Number(e.target.value) })}
                  startAdornment={
                    <InputAdornment position="start">
                      <PeopleIcon sx={{ color: PRIMARY }} />
                    </InputAdornment>
                  }
                >
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <MenuItem key={num} value={num}>
                      {num} người
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6} lg={2}>
              <FormControl fullWidth>
                <InputLabel>Loại phòng</InputLabel>
                <Select
                  value={searchParams.roomTypeId}
                  label="Loại phòng"
                  onChange={(e) => setSearchParams({ ...searchParams, roomTypeId: e.target.value })}
                >
                  <MenuItem value="">Tất cả</MenuItem>
                  {allRoomTypes.map((type) => (
                    <MenuItem key={type.RoomTypeID} value={type.RoomTypeID.toString()}>
                      {type.TypeName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6} lg={2}>
              <FormControl fullWidth>
                <InputLabel>Sắp xếp</InputLabel>
                <Select
                  value={sortBy}
                  label="Sắp xếp"
                  onChange={(e) => setSortBy(e.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <FilterIcon sx={{ color: PRIMARY }} />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="price">Giá: Thấp → Cao</MenuItem>
                  <MenuItem value="-price">Giá: Cao → Thấp</MenuItem>
                  <MenuItem value="capacity">Sức chứa</MenuItem>
                  <MenuItem value="availability">Phòng trống</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography gutterBottom variant="body2" color="text.secondary" fontWeight={600}>
                Khoảng giá: {searchParams.minPrice.toLocaleString()}₫ - {searchParams.maxPrice.toLocaleString()}₫
              </Typography>
              <Slider
                value={[searchParams.minPrice, searchParams.maxPrice]}
                onChange={(e, val) => {
                  const [min, max] = val as number[];
                  setSearchParams({ ...searchParams, minPrice: min, maxPrice: max });
                }}
                valueLabelDisplay="auto"
                min={0}
                max={3000000}
                step={100000}
                sx={{ color: PRIMARY }}
              />
            </Grid>
          </Grid>

          <Box display="flex" gap={2} mt={3}>
            <Button
              variant="contained"
              startIcon={<SearchIcon />}
              onClick={handleSearch}
              sx={{
                bgcolor: PRIMARY,
                fontWeight: 700,
                px: 4,
                borderRadius: 2,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: '#0a3a5f',
                },
              }}
            >
              Tìm kiếm
            </Button>
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{
                borderColor: PRIMARY,
                color: PRIMARY,
                fontWeight: 600,
                px: 4,
                borderRadius: 2,
                textTransform: 'none',
                '&:hover': {
                  borderColor: '#0a3a5f',
                  bgcolor: 'rgba(15, 76, 129, 0.05)',
                },
              }}
            >
              Đặt lại bộ lọc
            </Button>
          </Box>
        </Paper>

        {/* Results Summary */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6" fontWeight={800} color={PRIMARY}>
            {filteredRoomTypes.length} phòng phù hợp
          </Typography>
        </Box>

        {/* Room Cards */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {filteredRoomTypes.map((roomType) => (
            <Grid item xs={12} md={6} lg={4} key={roomType.RoomTypeID}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 4,
                  border: '1px solid #E5EAF0',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-10px)',
                    boxShadow: '0 20px 40px rgba(15,76,129,.18)',
                  },
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <CardMedia
                    component="img"
                    height="220"
                    image={getRoomImage(roomType.TypeName, roomType.ImageURL)}
                    alt={roomType.TypeName}
                    sx={{ objectFit: 'cover' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      bgcolor: 'white',
                      borderRadius: 2,
                      px: 2,
                      py: 0.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}
                  >
                    <HotelIcon sx={{ fontSize: 16, color: PRIMARY }} />
                    <Typography variant="caption" fontWeight={700} color={PRIMARY}>
                      {roomType.AvailableRooms} trống
                    </Typography>
                  </Box>
                </Box>

                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
                  <Typography variant="h6" fontWeight={800} color={PRIMARY} gutterBottom>
                    {roomType.TypeName}
                  </Typography>

                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    sx={{ mb: 2, minHeight: 40 }}
                  >
                    {roomType.Description}
                  </Typography>

                  <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                    <Chip
                      icon={<PeopleIcon sx={{ fontSize: 16 }} />}
                      label={`${roomType.Capacity} người`}
                      size="small"
                      sx={{
                        bgcolor: '#F0F4F8',
                        color: PRIMARY,
                        fontWeight: 600,
                      }}
                    />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box display="flex" justifyContent="space-between" alignItems="center" mt="auto">
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Giá mỗi đêm
                      </Typography>
                      <Typography variant="h5" fontWeight={800} color={PRIMARY}>
                        {roomType.BasePrice.toLocaleString()}₫
                      </Typography>
                    </Box>

                    <Button
                      variant="contained"
                      onClick={() => handleOpenBooking(roomType)}
                      disabled={roomType.AvailableRooms === 0}
                      sx={{
                        bgcolor: GOLD,
                        color: '#1E293B',
                        fontWeight: 800,
                        px: 3,
                        py: 1.2,
                        borderRadius: 999,
                        textTransform: 'none',
                        '&:hover': {
                          bgcolor: '#B8933E',
                          transform: 'translateY(-2px)',
                        },
                        '&:disabled': {
                          bgcolor: 'grey.300',
                        },
                        transition: 'all .25s',
                      }}
                    >
                      Đặt Ngay
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {filteredRoomTypes.length === 0 && !loading && (
          <Paper
            sx={{
              p: 8,
              textAlign: 'center',
              borderRadius: 4,
              border: '1px solid #E5EAF0',
            }}
          >
            <HotelIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" fontWeight={700} gutterBottom>
              Không tìm thấy phòng phù hợp
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Vui lòng thử điều chỉnh bộ lọc hoặc chọn ngày khác
            </Typography>
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{
                borderColor: PRIMARY,
                color: PRIMARY,
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
              }}
            >
              Đặt lại tìm kiếm
            </Button>
          </Paper>
        )}
      </Container>

      {/* Booking Dialog */}
      <Dialog
        open={openBookingDialog}
        onClose={handleCloseBooking}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxHeight: '90vh',
          },
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: '1px solid', 
          borderColor: 'divider',
          bgcolor: PRIMARY,
          color: 'white',
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <CheckCircleIcon sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Xác Nhận Đặt Phòng
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {selectedRoomType?.TypeName}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 3, mt: 2 }}>
          {selectedRoomType && (
            <Stack spacing={3}>
              {/* Room Selection */}
              {availableRooms.length > 0 && (
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700} mb={2} color={PRIMARY}>
                    Chọn phòng ({availableRooms.length} phòng trống)
                  </Typography>
                  <RadioGroup
                    value={selectedRoom?.RoomID?.toString() || ''}
                    onChange={(e) => {
                      const room = availableRooms.find(r => r.RoomID.toString() === e.target.value);
                      if (room) setSelectedRoom(room);
                    }}
                  >
                    <List sx={{ p: 0 }}>
                      {availableRooms.map((room) => (
                        <ListItem
                          key={room.RoomID}
                          sx={{
                            border: '1px solid',
                            borderColor: selectedRoom?.RoomID === room.RoomID ? PRIMARY : 'divider',
                            borderRadius: 2,
                            mb: 1,
                            bgcolor: selectedRoom?.RoomID === room.RoomID ? '#F0F4F8' : 'transparent',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                              borderColor: PRIMARY,
                              bgcolor: '#F0F4F8',
                            }
                          }}
                        >
                          <FormControlLabel
                            value={room.RoomID.toString()}
                            control={<Radio sx={{ color: PRIMARY, '&.Mui-checked': { color: PRIMARY } }} />}
                            label={
                              <Box>
                                <Typography variant="body1" fontWeight={600}>
                                  Phòng {room.RoomNumber}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Tầng {room.FloorNumber} • {room.Status}
                                </Typography>
                              </Box>
                            }
                            sx={{ width: '100%', m: 0 }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </RadioGroup>
                </Paper>
              )}

              {availableRooms.length === 0 && (
                <Alert severity="warning" icon={<InfoIcon />} sx={{ borderRadius: 2 }}>
                  <Typography variant="body2" fontWeight={600}>
                    Không còn phòng trống
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Vui lòng chọn ngày khác hoặc loại phòng khác
                  </Typography>
                </Alert>
              )}

              {/* Booking Details */}
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight={700} mb={3} color={PRIMARY}>
                  Chi tiết đặt phòng
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={6}>
                    <Stack spacing={0.5}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Ngày nhận phòng
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <CalendarIcon fontSize="small" sx={{ color: PRIMARY }} />
                        <Typography variant="body1" fontWeight={600}>
                          {searchParams.checkInDate ? new Date(searchParams.checkInDate).toLocaleDateString('vi-VN') : 'Chưa chọn'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={6}>
                    <Stack spacing={0.5}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Ngày trả phòng
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <CalendarIcon fontSize="small" sx={{ color: PRIMARY }} />
                        <Typography variant="body1" fontWeight={600}>
                          {searchParams.checkOutDate ? new Date(searchParams.checkOutDate).toLocaleDateString('vi-VN') : 'Chưa chọn'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={6}>
                    <Stack spacing={0.5}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Số đêm
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <BedIcon fontSize="small" sx={{ color: PRIMARY }} />
                        <Typography variant="body1" fontWeight={600}>
                          {calculateNights()} đêm
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={6}>
                    <Stack spacing={0.5}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Số khách
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <PeopleIcon fontSize="small" sx={{ color: PRIMARY }} />
                        <Typography variant="body1" fontWeight={600}>
                          {searchParams.guests} người
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                {/* Special Requests */}
                <TextField
                  fullWidth
                  label="Yêu cầu đặc biệt (tùy chọn)"
                  multiline
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="VD: Tầng cao, phòng view biển, giường đôi..."
                  sx={{ mb: 3 }}
                />

                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    Giá phòng / đêm
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color={PRIMARY}>
                    {selectedRoomType.BasePrice.toLocaleString('vi-VN')}₫
                  </Typography>
                </Box>
              </Paper>

              {/* Total Price */}
              <Paper 
                sx={{ 
                  p: 3,
                  borderRadius: 2,
                  bgcolor: '#F0F4F8',
                  border: '2px solid',
                  borderColor: PRIMARY,
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h6" fontWeight={700} gutterBottom color={PRIMARY}>
                      Tổng thanh toán
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ({calculateNights()} đêm × {selectedRoomType.BasePrice.toLocaleString('vi-VN')}₫)
                    </Typography>
                  </Box>
                  <Typography variant="h4" color={PRIMARY} fontWeight={800}>
                    {calculateTotalPrice().toLocaleString('vi-VN')}₫
                  </Typography>
                </Box>
              </Paper>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button 
            onClick={handleCloseBooking} 
            size="large"
            disabled={bookingLoading}
            sx={{ 
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
            }}
          >
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleBooking}
            size="large"
            disabled={
              !searchParams.checkInDate || 
              !searchParams.checkOutDate || 
              !selectedRoom || 
              availableRooms.length === 0 ||
              bookingLoading
            }
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 800,
              px: 4,
              bgcolor: GOLD,
              color: '#1E293B',
              '&:hover': {
                bgcolor: '#B8933E',
              },
              '&:disabled': {
                bgcolor: 'grey.300',
              }
            }}
          >
            {bookingLoading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Xác nhận đặt phòng'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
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
          sx={{ width: '100%', borderRadius: 2, fontWeight: 600 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RoomsPage;