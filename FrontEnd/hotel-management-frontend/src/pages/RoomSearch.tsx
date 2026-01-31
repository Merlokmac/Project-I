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
} from '@mui/icons-material';
import axios from 'axios';
import Grid from '@mui/material/GridLegacy';

const API_URL = "http://localhost:8000/api";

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

const RoomSearch: React.FC = () => {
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

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info',
  });

  // Search filters
  const [searchParams, setSearchParams] = useState({
    checkInDate: '',
    checkOutDate: '',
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

  const fetchRoomTypes = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/room-types`, {
        headers: { Authorization: `Bearer ${token}` }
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
      checkInDate: '',
      checkOutDate: '',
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
          headers: { Authorization: `Bearer ${token}` }
        });
        const available = response.data.filter((room: Room) => room.Status === 'Available');
        setAvailableRooms(available);
        if (available.length > 0) {
          setSelectedRoom(available[0]);
        }
      } else {
        const response = await axios.get(
          `${API_URL}/rooms/available?checkInDate=${searchParams.checkInDate}&checkOutDate=${searchParams.checkOutDate}&roomTypeId=${roomTypeId}`,
          { headers: { Authorization: `Bearer ${token}` } }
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

  const calculateTotalPrice = () => {
    if (!selectedRoomType || !searchParams.checkInDate || !searchParams.checkOutDate) return 0;

    const checkIn = new Date(searchParams.checkInDate);
    const checkOut = new Date(searchParams.checkOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24));

    return selectedRoomType.BasePrice * nights;
  };

  const calculateNights = () => {
    if (!searchParams.checkInDate || !searchParams.checkOutDate) return 0;
    const checkIn = new Date(searchParams.checkInDate);
    const checkOut = new Date(searchParams.checkOutDate);
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24));
  };

  const validateBooking = (): string | null => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    if (!user?.CustomerID) {
      return 'Vui lòng đăng nhập để đặt phòng';
    }

    if (!selectedRoom) {
      return 'Vui lòng chọn phòng';
    }

    if (!searchParams.checkInDate || !searchParams.checkOutDate) {
      return 'Vui lòng chọn ngày nhận phòng và trả phòng';
    }

    const checkIn = new Date(searchParams.checkInDate);
    const checkOut = new Date(searchParams.checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (checkIn < today) {
      return 'Ngày nhận phòng phải từ hôm nay trở đi';
    }

    if (checkOut <= checkIn) {
      return 'Ngày trả phòng phải sau ngày nhận phòng';
    }

    if (searchParams.guests < 1) {
      return 'Số khách phải lớn hơn 0';
    }

    if (selectedRoomType && searchParams.guests > selectedRoomType.Capacity) {
      return `Số khách vượt quá sức chứa của phòng (tối đa ${selectedRoomType.Capacity} người)`;
    }

    return null;
  };

  const handleBooking = async () => {
    try {
      // Validate
      const validationError = validateBooking();
      if (validationError) {
        showSnackbar(validationError, 'warning');
        return;
      }

      setBookingLoading(true);

      const userStr = localStorage.getItem('user');
      const user = JSON.parse(userStr!);
      const token = localStorage.getItem('token');

      const totalPrice = calculateTotalPrice();

      const bookingData = {
        RoomID: selectedRoom!.RoomID,
        CustomerID: user.CustomerID,
        CheckInDate: searchParams.checkInDate,
        CheckOutDate: searchParams.checkOutDate,
        NumberOfGuests: searchParams.guests,
        TotalRoomCharge: totalPrice,
        SpecialRequests: specialRequests.trim() || undefined,
      };

      const response = await axios.post(`${API_URL}/bookings`, bookingData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      showSnackbar(
        `Đặt phòng ${selectedRoom!.RoomNumber} thành công! Mã đặt phòng: ${response.data.BookingID}`,
        'success'
      );

      handleCloseBooking();
      
      setTimeout(() => {
        fetchRoomTypes();
      }, 1000);

    } catch (error: any) {
      console.error('Error creating booking:', error);
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra khi đặt phòng. Vui lòng thử lại.';
      showSnackbar(errorMsg, 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const roomAmenities = [
    { icon: <WifiIcon />, label: 'Free WiFi' },
    { icon: <RestaurantIcon />, label: 'Breakfast' },
    { icon: <ParkingIcon />, label: 'Parking' },
    { icon: <PoolIcon />, label: 'Pool' },
    { icon: <GymIcon />, label: 'Gym' },
    { icon: <SpaIcon />, label: 'Spa' },
  ];

  return (
    <Box sx={{ bgcolor: '#f8f9fb', minHeight: '100vh' }}>
      {/* Hero Search Section */}
      <Box
        sx={{
          background: 'linear-gradient(165deg, #1e3c72 0%, #2a5298 50%, #7e8ba3 100%)',
          pt: 8,
          pb: 12,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)',
            pointerEvents: 'none',
          }
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={1} mb={5} sx={{ position: 'relative', zIndex: 1 }}>
            <Typography 
              variant="h2" 
              fontWeight={700} 
              sx={{ 
                color: 'white',
                fontFamily: '"Playfair Display", Georgia, serif',
                letterSpacing: '-0.5px',
                textShadow: '0 2px 20px rgba(0,0,0,0.2)',
              }}
            >
              Tìm Phòng Lý Tưởng
            </Typography>
            <Typography 
              variant="h5" 
              sx={{ 
                color: 'rgba(255,255,255,0.95)', 
                fontWeight: 300,
                letterSpacing: '0.5px',
              }}
            >
              Trải nghiệm nghỉ dưỡng đẳng cấp với giá tốt nhất
            </Typography>
          </Stack>

          {/* Search Box */}
          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 4,
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.3)',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>             
                <TextField
                  fullWidth
                  label="Ngày nhận phòng"
                  type="date"
                  value={searchParams.checkInDate}
                  onChange={(e) => setSearchParams({ ...searchParams, checkInDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: new Date().toISOString().split('T')[0] }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'white',
                      '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
                    }
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarIcon color="primary" />
                        </InputAdornment>
                      ),
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Ngày trả phòng"
                  type="date"
                  value={searchParams.checkOutDate}
                  onChange={(e) => setSearchParams({ ...searchParams, checkOutDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: searchParams.checkInDate || new Date().toISOString().split('T')[0] }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'white',
                      '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
                    }
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarIcon color="primary" />
                        </InputAdornment>
                      ),
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Số khách"
                  type="number"
                  value={searchParams.guests}
                  onChange={(e) => setSearchParams({ ...searchParams, guests: parseInt(e.target.value) || 1 })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'white',
                      '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
                    }
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PeopleIcon color="primary" />
                        </InputAdornment>
                      ),
                      inputProps: { min: 1, max: 10 }
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  startIcon={<SearchIcon />}
                  onClick={handleSearch}
                  sx={{ 
                    height: 56,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 32px rgba(102, 126, 234, 0.5)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  Tìm Phòng
                </Button>
              </Grid>
            </Grid>

            {/* Additional Filters */}
            <Box sx={{ mt: 4 }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                <FilterIcon color="primary" />
                <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                  Bộ lọc nâng cao
                </Typography>
              </Stack>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Loại phòng</InputLabel>
                    <Select
                      value={searchParams.roomTypeId}
                      onChange={(e) => setSearchParams({ ...searchParams, roomTypeId: e.target.value })}
                      label="Loại phòng"
                      sx={{ 
                        borderRadius: 2,
                        bgcolor: 'white',
                      }}
                    >
                      <MenuItem value="">
                        <em>Tất cả loại phòng</em>
                      </MenuItem>
                      {allRoomTypes.map((rt) => (
                        <MenuItem key={rt.RoomTypeID} value={rt.RoomTypeID.toString()}>
                          {rt.TypeName} - {rt.BasePrice.toLocaleString('vi-VN')}₫/đêm
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={3}>
                  <Box>
                    <Typography variant="caption" fontWeight={600} gutterBottom color="text.secondary" display="block">
                      Khoảng giá mỗi đêm
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                      <Chip 
                        label={`${searchParams.minPrice.toLocaleString('vi-VN')}₫`}
                        size="small"
                        sx={{ 
                          fontWeight: 600,
                          bgcolor: 'primary.light',
                          color: 'primary.dark',
                        }}
                      />
                      <Slider
                        value={[searchParams.minPrice, searchParams.maxPrice]}
                        onChange={(e, newValue) => {
                          const [min, max] = newValue as number[];
                          setSearchParams({ ...searchParams, minPrice: min, maxPrice: max });
                        }}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(value) => `${value.toLocaleString('vi-VN')}₫`}
                        min={0}
                        max={3000000}
                        step={100000}
                        sx={{ 
                          flex: 1,
                          '& .MuiSlider-thumb': {
                            width: 20,
                            height: 20,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                          },
                          '& .MuiSlider-track': {
                            height: 6,
                          },
                          '& .MuiSlider-rail': {
                            height: 6,
                            opacity: 0.3,
                          }
                        }}
                      />
                      <Chip 
                        label={`${searchParams.maxPrice.toLocaleString('vi-VN')}₫`}
                        size="small"
                        sx={{ 
                          fontWeight: 600,
                          bgcolor: 'primary.light',
                          color: 'primary.dark',
                        }}
                      />
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* Results Section */}
      <Container maxWidth="lg" sx={{ mt: -6, pb: 8, position: 'relative', zIndex: 2 }}>
        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Results Header */}
        <Paper 
          elevation={3}
          sx={{ 
            p: 3, 
            mb: 4,
            borderRadius: 3,
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            background: 'white',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              {loading ? 'Đang tải...' : `${filteredRoomTypes.length} loại phòng có sẵn`}
            </Typography>
            {searchParams.checkInDate && searchParams.checkOutDate && (
              <Typography variant="body2" color="text.secondary">
                {calculateNights()} đêm • {searchParams.guests} khách
                {searchParams.roomTypeId && (
                  <Chip 
                    label={allRoomTypes.find(rt => rt.RoomTypeID.toString() === searchParams.roomTypeId)?.TypeName || ''}
                    size="small"
                    onDelete={() => setSearchParams({ ...searchParams, roomTypeId: '' })}
                    sx={{ ml: 1 }}
                  />
                )}
              </Typography>
            )}
          </Box>
          <Stack direction="row" spacing={2} alignItems="center">
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ 
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Đặt lại bộ lọc
            </Button>
            <FormControl sx={{ minWidth: 220 }}>
              <InputLabel>Sắp xếp</InputLabel>
              <Select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="Sắp xếp"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="price">Giá: Thấp đến cao</MenuItem>
                <MenuItem value="-price">Giá: Cao đến thấp</MenuItem>
                <MenuItem value="capacity">Sức chứa: Lớn nhất</MenuItem>
                <MenuItem value="availability">Phòng trống nhiều nhất</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Paper>

        {/* Loading */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={60} />
          </Box>
        )}

        {/* Room Cards */}
        {!loading && (
          <Grid container spacing={4}>
            {filteredRoomTypes.map((roomType) => (
              <Grid item xs={12} md={6} lg={4} key={roomType.RoomTypeID}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    overflow: 'hidden',
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-12px)',
                      boxShadow: '0 24px 48px rgba(0,0,0,0.12)',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <Box sx={{ position: 'relative', overflow: 'hidden' }}>
                    <CardMedia
                      component="img"
                      height="260"
                      image={roomType.ImageURL || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'}
                      alt={roomType.TypeName}
                      sx={{ 
                        objectFit: 'cover',
                        transition: 'transform 0.6s ease',
                        '&:hover': {
                          transform: 'scale(1.1)',
                        }
                      }}
                    />
                    <Chip
                      icon={<StarIcon sx={{ fontSize: 16 }} />}
                      label="4.5"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        bgcolor: 'rgba(255,255,255,0.95)',
                        fontWeight: 600,
                        backdropFilter: 'blur(8px)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      }}
                    />
                    {roomType.AvailableRooms > 0 && (
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                        label={`${roomType.AvailableRooms} phòng trống`}
                        size="small"
                        color="success"
                        sx={{
                          position: 'absolute',
                          top: 16,
                          left: 16,
                          bgcolor: 'rgba(76, 175, 80, 0.95)',
                          color: 'white',
                          fontWeight: 600,
                          backdropFilter: 'blur(8px)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        }}
                      />
                    )}
                  </Box>

                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                      <Typography variant="h6" fontWeight={700} sx={{ flex: 1 }}>
                        {roomType.TypeName}
                      </Typography>
                      <Chip
                        icon={<PeopleIcon sx={{ fontSize: 16 }} />}
                        label={`${roomType.Capacity}`}
                        size="small"
                        sx={{ 
                          bgcolor: 'primary.light',
                          color: 'primary.dark',
                          fontWeight: 600,
                        }}
                      />
                    </Box>

                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ 
                        mb: 3, 
                        flexGrow: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.6,
                      }}
                    >
                      {roomType.Description || 'Phòng sang trọng với đầy đủ tiện nghi hiện đại'}
                    </Typography>

                    {/* Amenities */}
                    <Box display="flex" flexWrap="wrap" gap={1} mb={3}>
                      {roomAmenities.slice(0, 3).map((amenity, idx) => (
                        <Chip
                          key={idx}
                          icon={amenity.icon}
                          label={amenity.label}
                          size="small"
                          variant="outlined"
                          sx={{ 
                            borderColor: 'divider',
                            '& .MuiChip-icon': { fontSize: 16 }
                          }}
                        />
                      ))}
                    </Box>

                    {/* Room Stats */}
                    <Box display="flex" gap={2} mb={3}>
                      <Chip
                        icon={<HotelIcon sx={{ fontSize: 16 }} />}
                        label={`${roomType.TotalRooms} phòng`}
                        size="small"
                        variant="outlined"
                        sx={{ borderColor: 'divider' }}
                      />
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                        label={`${roomType.AvailableRooms} trống`}
                        size="small"
                        color={roomType.AvailableRooms > 0 ? 'success' : 'default'}
                        variant={roomType.AvailableRooms > 0 ? 'filled' : 'outlined'}
                      />
                    </Box>

                    <Divider sx={{ mb: 3 }} />

                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Từ
                        </Typography>
                        <Typography variant="h5" color="primary.main" fontWeight={700}>
                          {roomType.BasePrice.toLocaleString('vi-VN')}₫
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          / đêm
                        </Typography>
                      </Box>
                      <Button
                        variant="contained"
                        onClick={() => handleOpenBooking(roomType)}
                        disabled={roomType.AvailableRooms === 0}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          px: 3,
                          py: 1.5,
                          background: roomType.AvailableRooms > 0 
                            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                            : 'grey.300',
                          boxShadow: roomType.AvailableRooms > 0 
                            ? '0 4px 16px rgba(102, 126, 234, 0.3)'
                            : 'none',
                          '&:hover': {
                            boxShadow: roomType.AvailableRooms > 0 
                              ? '0 6px 24px rgba(102, 126, 234, 0.4)'
                              : 'none',
                            transform: roomType.AvailableRooms > 0 
                              ? 'translateY(-2px)'
                              : 'none',
                          },
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {roomType.AvailableRooms > 0 ? 'Đặt ngay' : 'Hết phòng'}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* No Results */}
        {!loading && filteredRoomTypes.length === 0 && (
          <Paper 
            sx={{ 
              p: 8, 
              textAlign: 'center',
              borderRadius: 3,
              border: '2px dashed',
              borderColor: 'divider',
            }}
          >
            <HotelIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 3, opacity: 0.3 }} />
            <Typography variant="h5" fontWeight={600} gutterBottom>
              Không tìm thấy phòng phù hợp
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={3}>
              Vui lòng thử điều chỉnh tiêu chí tìm kiếm của bạn
            </Typography>
            <Button 
              variant="outlined" 
              onClick={handleResetFilters}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              Đặt lại bộ lọc
            </Button>
          </Paper>
        )}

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
            }
          }}
        >
          <DialogTitle 
            sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              py: 3,
            }}
          >
            <Typography variant="h5" fontWeight={700}>
              Xác nhận đặt phòng
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
              {selectedRoomType?.TypeName}
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            {selectedRoomType && (
              <Stack spacing={3}>
                {/* Room Image */}
                <Box 
                  sx={{ 
                    borderRadius: 2, 
                    overflow: 'hidden',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <img 
                    src={selectedRoomType.ImageURL || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'}
                    alt={selectedRoomType.TypeName}
                    style={{ width: '100%', height: 200, objectFit: 'cover' }}
                  />
                </Box>

                {/* Room Selection */}
                {availableRooms.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      Chọn phòng ({availableRooms.length} phòng trống)
                    </Typography>
                    <RadioGroup
                      value={selectedRoom?.RoomID.toString()}
                      onChange={(e) => {
                        const room = availableRooms.find(r => r.RoomID.toString() === e.target.value);
                        setSelectedRoom(room || null);
                      }}
                    >
                      <List>
                        {availableRooms.map((room) => (
                          <ListItem
                            key={room.RoomID}
                            sx={{
                              border: '1px solid',
                              borderColor: selectedRoom?.RoomID === room.RoomID ? 'primary.main' : 'divider',
                              borderRadius: 2,
                              mb: 1,
                              bgcolor: selectedRoom?.RoomID === room.RoomID ? 'primary.50' : 'transparent',
                              transition: 'all 0.2s',
                              '&:hover': {
                                borderColor: 'primary.main',
                                bgcolor: 'primary.50',
                              }
                            }}
                          >
                            <FormControlLabel
                              value={room.RoomID.toString()}
                              control={<Radio />}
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
                  <Typography variant="h6" fontWeight={700} mb={3}>
                    Chi tiết đặt phòng
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={6}>
                      <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Ngày nhận phòng
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <CalendarIcon fontSize="small" color="primary" />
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
                          <CalendarIcon fontSize="small" color="primary" />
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
                          <BedIcon fontSize="small" color="primary" />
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
                          <PeopleIcon fontSize="small" color="primary" />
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
                    <Typography variant="h6" fontWeight={700} color="primary">
                      {selectedRoomType.BasePrice.toLocaleString('vi-VN')}₫
                    </Typography>
                  </Box>
                </Paper>

                {/* Total Price */}
                <Paper 
                  sx={{ 
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                    border: '2px solid',
                    borderColor: 'primary.light',
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="h6" fontWeight={700} gutterBottom>
                        Tổng thanh toán
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ({calculateNights()} đêm × {selectedRoomType.BasePrice.toLocaleString('vi-VN')}₫)
                      </Typography>
                    </Box>
                    <Typography variant="h4" color="primary.main" fontWeight={700}>
                      {calculateTotalPrice().toLocaleString('vi-VN')}₫
                    </Typography>
                  </Box>
                </Paper>

                {/* Info Alert */}
                <Alert severity="info" icon={<InfoIcon />} sx={{ borderRadius: 2 }}>
                  <Typography variant="caption">
                    Đặt phòng sẽ ở trạng thái "Chờ xác nhận". Vui lòng chờ nhân viên xác nhận đặt phòng của bạn.
                  </Typography>
                </Alert>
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
                fontWeight: 600,
                px: 4,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 24px rgba(102, 126, 234, 0.4)',
                },
                '&:disabled': {
                  background: 'grey.300',
                  boxShadow: 'none',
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
      </Container>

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
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RoomSearch;