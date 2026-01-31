import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  AppBar,
  Toolbar,
  Avatar,
  LinearProgress,
  Alert,
  Stack,
} from '@mui/material';
import {
  DatePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  ArrowBack as ArrowBackIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Hotel as HotelIcon,
  Receipt as ReceiptIcon,
  AttachMoney as MoneyIcon,
  Event as EventIcon,
  Assessment as AssessmentIcon,
  CalendarToday as CalendarIcon,
  ShowChart as ShowChartIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import reportService from '../services/reportService';
import Grid from '@mui/material/GridLegacy';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#30cfd0'];

const RevenueReports: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // State cho filters
  const [reportType, setReportType] = useState<'daily' | 'monthly' | 'yearly' | 'custom'>('monthly');
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [fromDate, setFromDate] = useState<Date | null>(new Date());
  const [toDate, setToDate] = useState<Date | null>(new Date());
  
  // State cho data
  const [loading, setLoading] = useState(false);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [roomTypeData, setRoomTypeData] = useState<any[]>([]);
  const [topRooms, setTopRooms] = useState<any[]>([]);
  const [revenueStats, setRevenueStats] = useState<any>(null);

  useEffect(() => {
    fetchAllData();
  }, [reportType, selectedYear, selectedMonth]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Lấy thống kê tổng quan
      const stats = await reportService.getRevenue();
      setRevenueStats(stats);

      // Lấy dữ liệu theo loại báo cáo
      switch (reportType) {
        case 'daily':
          await fetchDailyReport();
          break;
        case 'monthly':
          await fetchMonthlyReport();
          break;
        case 'yearly':
          await fetchYearlyReport();
          break;
        case 'custom':
          await fetchCustomReport();
          break;
      }
      
      // Lấy thống kê theo loại phòng
      await fetchRoomTypeRevenue();
    } catch (error: any) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyReport = async () => {
    const dateStr = selectedDate?.toISOString().split('T')[0];
    const data = await reportService.getDailyRevenue(dateStr);
    setRevenueData(data);
    if (data.length > 0) {
      setSummaryData({
        TotalInvoices: data[0].TotalInvoices,
        TotalRevenue: data[0].TotalRevenue,
        PaidInvoices: data[0].PaidInvoices,
      });
    }
  };

  const fetchMonthlyReport = async () => {
    const data = await reportService.getMonthlyRevenue(selectedYear, selectedMonth);
    setRevenueData(data);
    if (data.length > 0) {
      setSummaryData({
        TotalInvoices: data[0].TotalInvoices,
        TotalRevenue: data[0].TotalRevenue,
        PaidInvoices: data[0].PaidInvoices,
      });
    }
  };

  const fetchYearlyReport = async () => {
    const data = await reportService.getYearlyRevenue(selectedYear);
    const formattedData = data.map((item) => ({
      ...item,
      MonthName: `Tháng ${item.Month}`,
    }));
    setRevenueData(formattedData);
    
    const totalRevenue = data.reduce((sum, item) => sum + item.TotalRevenue, 0);
    const totalInvoices = data.reduce((sum, item) => sum + item.TotalInvoices, 0);
    setSummaryData({
      TotalInvoices: totalInvoices,
      TotalRevenue: totalRevenue,
      AverageRevenue: totalRevenue / (data.length || 1),
    });
  };

  const fetchCustomReport = async () => {
    if (!fromDate || !toDate) return;
    
    const fromDateStr = fromDate.toISOString().split('T')[0];
    const toDateStr = toDate.toISOString().split('T')[0];
    
    const data = await reportService.getCustomRevenue(fromDateStr, toDateStr);
    setRevenueData(data.daily);
    setSummaryData(data.summary);
  };

  const fetchRoomTypeRevenue = async () => {
    let fromDateStr, toDateStr;
    
    if (reportType === 'custom' && fromDate && toDate) {
      fromDateStr = fromDate.toISOString().split('T')[0];
      toDateStr = toDate.toISOString().split('T')[0];
    }
    
    const data = await reportService.getRevenueByRoomType(fromDateStr, toDateStr);
    setRoomTypeData(data);
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const reportData: any = { type: reportType };
      
      if (reportType === 'custom' && fromDate && toDate) {
        reportData.fromDate = fromDate.toISOString().split('T')[0];
        reportData.toDate = toDate.toISOString().split('T')[0];
      }
      
      const result = await reportService.generateReport(reportData);
      setTopRooms(result.topRooms);
      alert('Báo cáo đã được tạo thành công!');
    } catch (error: any) {
      console.error('Error generating report:', error);
      alert('Có lỗi xảy ra khi tạo báo cáo');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount || 0);
  };

  const StatCard = ({ title, value, icon, color, subtitle, trend }: any) => (
    <Card
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: color,
        },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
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
            <Chip
              label={trend}
              size="small"
              sx={{
                mt: 1,
                bgcolor: trend.includes('+') ? '#e8f5e9' : '#ffebee',
                color: trend.includes('+') ? '#2e7d32' : '#c62828',
                fontWeight: 600,
              }}
            />
          )}
        </Box>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: `${color}15`,
            color: color,
          }}
        >
          {icon}
        </Box>
      </Box>
    </Card>
  );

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
            <IconButton color="inherit" onClick={() => navigate('/manager')}>
              <ArrowBackIcon />
            </IconButton>
            <Box
              sx={{
                p: 1.5,
                bgcolor: 'rgba(255,255,255,0.2)',
                borderRadius: 2,
                backdropFilter: 'blur(10px)',
              }}
            >
              <AssessmentIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} color="white">
                Báo Cáo Doanh Thu
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Thống kê & phân tích doanh thu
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

      {loading && <LinearProgress />}

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* FILTERS */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Grid container spacing={3} alignItems="flex-end">
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Loại Báo Cáo</InputLabel>
                <Select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as any)}
                  label="Loại Báo Cáo"
                >
                  <MenuItem value="daily">Theo Ngày</MenuItem>
                  <MenuItem value="monthly">Theo Tháng</MenuItem>
                  <MenuItem value="yearly">Theo Năm</MenuItem>
                  <MenuItem value="custom">Tùy Chỉnh</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {reportType === 'daily' && (
              <Grid item xs={12} md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Chọn Ngày"
                    value={selectedDate}
                    onChange={(date) => setSelectedDate(date)}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
            )}

            {reportType === 'monthly' && (
              <>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Năm"
                    type="number"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Tháng</InputLabel>
                    <Select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(Number(e.target.value))}
                      label="Tháng"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <MenuItem key={i + 1} value={i + 1}>
                          Tháng {i + 1}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}

            {reportType === 'yearly' && (
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Năm"
                  type="number"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                />
              </Grid>
            )}

            {reportType === 'custom' && (
              <>
                <Grid item xs={12} md={3}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Từ Ngày"
                      value={fromDate}
                      onChange={(date) => setFromDate(date)}
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </LocalizationProvider>
                </Grid>
                <Grid item xs={12} md={3}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Đến Ngày"
                      value={toDate}
                      onChange={(date) => setToDate(date)}
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </LocalizationProvider>
                </Grid>
              </>
            )}

            <Grid item xs={12} md="auto">
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={fetchAllData}
                  disabled={loading}
                >
                  Làm mới
                </Button>
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={generateReport}
                  disabled={loading}
                >
                  Tạo Báo Cáo
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* OVERALL STATS */}
        {revenueStats && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Tổng Doanh Thu"
                value={formatCurrency(revenueStats.revenue.TotalRevenue)}
                subtitle={`${revenueStats.revenue.PaidInvoices} hóa đơn đã thanh toán`}
                icon={<MoneyIcon sx={{ fontSize: 28 }} />}
                color="#2e7d32"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Tổng Hóa Đơn"
                value={revenueStats.revenue.TotalInvoices}
                subtitle={`${revenueStats.revenue.UnpaidInvoices} chưa thanh toán`}
                icon={<ReceiptIcon sx={{ fontSize: 28 }} />}
                color="#1976d2"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Tổng Booking"
                value={revenueStats.bookings.TotalBookings}
                subtitle={`${revenueStats.bookings.ConfirmedBookings} đã xác nhận`}
                icon={<CalendarIcon sx={{ fontSize: 28 }} />}
                color="#9c27b0"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Phòng Có Khách"
                value={revenueStats.rooms.OccupiedRooms}
                subtitle={`${revenueStats.rooms.AvailableRooms}/${revenueStats.rooms.TotalRooms} còn trống`}
                icon={<HotelIcon sx={{ fontSize: 28 }} />}
                color="#ed6c02"
              />
            </Grid>
          </Grid>
        )}

        {/* SUMMARY STATS */}
        {summaryData && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Tổng Doanh Thu Kỳ"
                value={formatCurrency(summaryData.TotalRevenue)}
                icon={<MoneyIcon sx={{ fontSize: 28 }} />}
                color="#2e7d32"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Tổng Hóa Đơn Kỳ"
                value={summaryData.TotalInvoices}
                subtitle="Đã thanh toán"
                icon={<ReceiptIcon sx={{ fontSize: 28 }} />}
                color="#1976d2"
              />
            </Grid>
            {summaryData.AverageRevenue !== undefined && (
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Trung Bình"
                  value={formatCurrency(summaryData.AverageRevenue)}
                  subtitle="Mỗi kỳ/hóa đơn"
                  icon={<TrendingUpIcon sx={{ fontSize: 28 }} />}
                  color="#9c27b0"
                />
              </Grid>
            )}
            {summaryData.MaxRevenue !== undefined && (
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Cao Nhất"
                  value={formatCurrency(summaryData.MaxRevenue)}
                  subtitle={`Thấp nhất: ${formatCurrency(summaryData.MinRevenue)}`}
                  icon={<ShowChartIcon sx={{ fontSize: 28 }} />}
                  color="#ed6c02"
                />
              </Grid>
            )}
          </Grid>
        )}

        {/* CHARTS */}
        {revenueData.length > 0 && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* REVENUE CHART */}
            <Grid item xs={12} md={reportType === 'yearly' ? 8 : 12}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Biểu Đồ Doanh Thu
                </Typography>
                <Divider sx={{ my: 2 }} />
                <ResponsiveContainer width="100%" height={350}>
                  {reportType === 'yearly' ? (
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="MonthName" stroke="#666" />
                      <YAxis stroke="#666" />
                      <RechartsTooltip
                        formatter={(value: any) => formatCurrency(value)}
                        contentStyle={{
                          borderRadius: 8,
                          border: '1px solid #e0e0e0',
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="TotalRevenue"
                        name="Doanh thu"
                        fill="#667eea"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  ) : (
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="Date" stroke="#666" />
                      <YAxis stroke="#666" />
                      <RechartsTooltip
                        formatter={(value: any) => formatCurrency(value)}
                        contentStyle={{
                          borderRadius: 8,
                          border: '1px solid #e0e0e0',
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="TotalRevenue"
                        name="Doanh thu"
                        stroke="#667eea"
                        strokeWidth={3}
                        dot={{ fill: '#667eea', r: 5 }}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </Paper>
            </Grid>

            {/* ROOM TYPE REVENUE PIE CHART */}
            {reportType === 'yearly' && roomTypeData.length > 0 && (
              <Grid item xs={12} md={4}>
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
                    Doanh Thu Theo Loại Phòng
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  {/* <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={roomTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.RoomType}: ${Math.round((entry.TotalRevenue / roomTypeData.reduce((sum, item) => sum + item.TotalRevenue, 0)) * 100)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="TotalRevenue"
                      >
                        {roomTypeData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        formatter={(value: any) => formatCurrency(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer> */}
                </Paper>
              </Grid>
            )}
          </Grid>
        )}

        {/* ROOM TYPE REVENUE TABLE */}
        {roomTypeData.length > 0 && (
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
              Thống Kê Theo Loại Phòng
            </Typography>
            <Divider sx={{ my: 2 }} />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Loại Phòng</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Số Booking</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Tổng Doanh Thu</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Trung Bình</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Số Phòng</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {roomTypeData.map((row, index) => (
                    <TableRow key={index} hover>
                      <TableCell>
                        <Chip
                          label={row.RoomType}
                          sx={{
                            bgcolor: `${COLORS[index % COLORS.length]}20`,
                            color: COLORS[index % COLORS.length],
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">{row.TotalBookings}</TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={600} color="success.main">
                          {formatCurrency(row.TotalRevenue)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(row.AverageRevenue)}
                      </TableCell>
                      <TableCell align="right">{row.TotalRooms}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        {/* TOP ROOMS TABLE */}
        {topRooms.length > 0 && (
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
              Top 10 Phòng Doanh Thu Cao Nhất
            </Typography>
            <Divider sx={{ my: 2 }} />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Xếp Hạng</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Số Phòng</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Loại Phòng</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Số Booking</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Tổng Doanh Thu</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topRooms.map((room, index) => (
                    <TableRow key={index} hover>
                      <TableCell>
                        <Chip
                          label={`#${index + 1}`}
                          size="small"
                          color={index < 3 ? 'primary' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight={600}>{room.RoomNumber}</Typography>
                      </TableCell>
                      <TableCell>{room.RoomType}</TableCell>
                      <TableCell align="right">{room.TotalBookings}</TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={600} color="success.main">
                          {formatCurrency(room.TotalRevenue)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        {/* NO DATA MESSAGE */}
        {!loading && revenueData.length === 0 && !revenueStats && (
          <Alert severity="info" sx={{ borderRadius: 3 }}>
            Không có dữ liệu cho khoảng thời gian đã chọn. Vui lòng chọn khoảng
            thời gian khác hoặc làm mới dữ liệu.
          </Alert>
        )}
      </Container>
    </Box>
  );
};

export default RevenueReports;