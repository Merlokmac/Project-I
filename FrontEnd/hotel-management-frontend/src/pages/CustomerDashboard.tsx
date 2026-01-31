import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  CardActionArea,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import {
  Search,
  EventNote,
  CalendarMonth,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import bookingService, { Booking } from '../services/bookingService';
import Grid from '@mui/material/GridLegacy';
import CustomerHeader from '../components/CustomerHeader';
import { useAuth } from '../hooks/useAuth';

const CustomerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [myBookings, setMyBookings] = useState<Booking[]>([]);

  useEffect(() => {
    bookingService.getByCustomer(1).then(res => {
      setMyBookings(
        res.filter(
          b => b.Status !== 'Cancelled' && b.Status !== 'Completed'
        )
      );
    });
  }, []);

  return (
    <Box bgcolor="#f4f6f8" minHeight="100vh">
      <CustomerHeader
        fullName={user?.FullName}
        onLogout={logout}
      />

      <Container sx={{ py: 5 }}>
        <Paper
          sx={{
            p: 6,
            mb: 5,
            borderRadius: 4,
            background:
              'linear-gradient(120deg, #1e3c72, #2a5298)',
            color: 'white',
          }}
        >
          <Typography variant="h4" fontWeight={800}>
            Kỳ nghỉ tuyệt vời bắt đầu từ đây ✨
          </Typography>
          <Typography sx={{ opacity: 0.9, mt: 1 }}>
            Tìm phòng với giá tốt nhất
          </Typography>

          <Button
            variant="contained"
            sx={{
              mt: 4,
              bgcolor: 'white',
              color: 'primary.main',
              fontWeight: 700,
            }}
            startIcon={<Search />}
            onClick={() => navigate('/customer/room-search')}
          >
            Tìm phòng ngay
          </Button>
        </Paper>

        {myBookings.length > 0 && (
          <Paper sx={{ p: 3, mb: 5, borderRadius: 3 }}>
            <Box display="flex" gap={1} mb={2}>
              <CalendarMonth color="primary" />
              <Typography fontWeight={700}>
                Đặt phòng hiện tại
              </Typography>
            </Box>

            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              {myBookings.slice(0, 2).map(b => (
                <Grid item xs={12} md={6} key={b.BookingID}>
                  <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                      <Typography fontWeight={700}>
                        Phòng {b.RoomNumber}
                      </Typography>
                      <Chip
                        size="small"
                        label={b.Status}
                        sx={{ mt: 1 }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}

        <Grid container spacing={3}>
          {[
            {
              title: 'Tìm phòng',
              icon: <Search />,
              path: '/customer/room-search',
            },
            {
              title: 'Đặt phòng của tôi',
              icon: <EventNote />,
              path: '/customer/my-bookings',
            },
          ].map((a, i) => (
            <Grid item xs={12} md={3} key={i}>
              <Card sx={{ borderRadius: 4 }}>
                <CardActionArea
                  sx={{ p: 3, textAlign: 'center' }}
                  onClick={() => navigate(a.path)}
                >
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    {a.icon}
                  </Avatar>
                  <Typography fontWeight={700}>
                    {a.title}
                  </Typography>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default CustomerDashboard;
