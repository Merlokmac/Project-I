import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  AppBar,
  Toolbar,
  Avatar,
  Tooltip,
  Alert,
  Snackbar,
  InputAdornment,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Hotel as HotelIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import roomService, { Room, CreateRoomData, UpdateRoomData } from '../services/roomService';
import roomTypeService, { RoomType } from '../services/roomTypeService';

const RoomManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRoomType, setFilterRoomType] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

  const [formData, setFormData] = useState<CreateRoomData>({
    RoomNumber: '',
    RoomTypeID: 0,
    FloorNumber: 1,
    Description: '',
  });

  const [editFormData, setEditFormData] = useState<UpdateRoomData>({
    RoomNumber: '',
    RoomTypeID: 0,
    FloorNumber: 1,
    Description: '',
  });

  const [newStatus, setNewStatus] = useState('');

  const statusOptions = ['Available', 'Occupied', 'Reserved', 'Maintenance', 'Cleaning'];

  useEffect(() => {
    fetchRooms();
    fetchRoomTypes();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const data = await roomService.getAll();
      setRooms(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tải dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomTypes = async () => {
    try {
      const data = await roomTypeService.getAll();
      setRoomTypes(data);
    } catch (error: any) {
      console.error('Error fetching room types:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await roomService.search({
        keyword: searchKeyword,
        status: filterStatus,
        roomTypeId: filterRoomType ? Number(filterRoomType) : undefined,
      });
      setRooms(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tìm kiếm', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await roomService.create(formData);
      showSnackbar('Thêm phòng thành công', 'success');
      setOpenDialog(false);
      resetForm();
      fetchRooms();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi thêm phòng', 'error');
    }
  };

  const handleEdit = async () => {
    if (!selectedRoom) return;
    try {
      await roomService.update(selectedRoom.RoomID, editFormData);
      showSnackbar('Cập nhật thành công', 'success');
      setOpenEditDialog(false);
      fetchRooms();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi cập nhật', 'error');
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedRoom || !newStatus) return;
    try {
      await roomService.updateStatus(selectedRoom.RoomID, newStatus);
      showSnackbar('Cập nhật trạng thái thành công', 'success');
      setOpenStatusDialog(false);
      fetchRooms();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái', 'error');
    }
  };

  const handleDelete = async (room: Room) => {
    if (!window.confirm(`Bạn có chắc muốn xóa phòng "${room.RoomNumber}"?`)) return;
    try {
      await roomService.delete(room.RoomID);
      showSnackbar('Xóa phòng thành công', 'success');
      fetchRooms();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi xóa phòng', 'error');
    }
  };

  const openEditForm = (room: Room) => {
    setSelectedRoom(room);
    setEditFormData({
      RoomNumber: room.RoomNumber,
      RoomTypeID: room.RoomTypeID,
      FloorNumber: room.FloorNumber || 1,
      Description: room.Description || '',
    });
    setOpenEditDialog(true);
  };

  const openStatusForm = (room: Room) => {
    setSelectedRoom(room);
    setNewStatus(room.Status);
    setOpenStatusDialog(true);
  };

  const resetForm = () => {
    setFormData({
      RoomNumber: '',
      RoomTypeID: roomTypes.length > 0 ? roomTypes[0].RoomTypeID : 0,
      FloorNumber: 1,
      Description: '',
    });
  };

  const showSnackbar = (message: string, severity: any) => {
    setSnackbar({ open: true, message, severity });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'success';
      case 'Occupied':
        return 'error';
      case 'Reserved':
        return 'warning';
      case 'Maintenance':
        return 'info';
      case 'Cleaning':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'Available':
        return 'Trống';
      case 'Occupied':
        return 'Đã đặt';
      case 'Reserved':
        return 'Đã đặt trước';
      case 'Maintenance':
        return 'Bảo trì';
      case 'Cleaning':
        return 'Đang dọn';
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
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton color="inherit" onClick={() => navigate('/manager')}>
              <BackIcon />
            </IconButton>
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
                Quản Lý Phòng
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Quản lý và cập nhật thông tin phòng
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
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          {/* FILTERS & ACTIONS */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2} flexWrap="wrap">
            <Box display="flex" gap={2} flexWrap="wrap">
              <TextField
                placeholder="Tìm số phòng..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 250 }}
                size="small"
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={filterStatus}
                  label="Trạng thái"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="">Tất cả</MenuItem>
                  {statusOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      {getStatusText(status)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Loại phòng</InputLabel>
                <Select
                  value={filterRoomType}
                  label="Loại phòng"
                  onChange={(e) => setFilterRoomType(e.target.value)}
                >
                  <MenuItem value="">Tất cả</MenuItem>
                  {roomTypes.map((type) => (
                    <MenuItem key={type.RoomTypeID} value={type.RoomTypeID}>
                      {type.TypeName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={handleSearch}
              >
                Lọc
              </Button>
            </Box>
            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchRooms}
              >
                Làm mới
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Thêm Phòng
              </Button>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>ID</strong></TableCell>
                  <TableCell><strong>Số phòng</strong></TableCell>
                  <TableCell><strong>Tầng</strong></TableCell>
                  <TableCell><strong>Loại phòng</strong></TableCell>
                  <TableCell><strong>Sức chứa</strong></TableCell>
                  <TableCell><strong>Giá</strong></TableCell>
                  <TableCell><strong>Trạng thái</strong></TableCell>
                  <TableCell><strong>Mô tả</strong></TableCell>
                  <TableCell align="center"><strong>Thao tác</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rooms.map((room) => (
                  <TableRow key={room.RoomID} hover>
                    <TableCell>{room.RoomID}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                          {room.RoomNumber}
                        </Avatar>
                        <strong>{room.RoomNumber}</strong>
                      </Box>
                    </TableCell>
                    <TableCell>{room.FloorNumber || '-'}</TableCell>
                    <TableCell>{room.TypeName}</TableCell>
                    <TableCell>{room.Capacity} người</TableCell>
                    <TableCell>{room.BasePrice.toLocaleString('vi-VN')}₫</TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(room.Status)}
                        color={getStatusColor(room.Status)}
                        size="small"
                        onClick={() => openStatusForm(room)}
                        sx={{ cursor: 'pointer' }}
                      />
                    </TableCell>
                    <TableCell>{room.Description || '-'}</TableCell>
                    <TableCell align="center">
                      <Tooltip title="Sửa">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openEditForm(room)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(room)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {rooms.length === 0 && !loading && (
            <Box textAlign="center" py={6}>
              <HotelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2, opacity: 0.3 }} />
              <Typography color="text.secondary">Chưa có phòng nào</Typography>
            </Box>
          )}
        </Paper>
      </Container>

      {/* CREATE DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm Phòng Mới</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Số phòng"
              value={formData.RoomNumber}
              onChange={(e) => setFormData({ ...formData, RoomNumber: e.target.value })}
              fullWidth
              required
            />
            <TextField
              select
              label="Loại phòng"
              value={formData.RoomTypeID}
              onChange={(e) => setFormData({ ...formData, RoomTypeID: Number(e.target.value) })}
              fullWidth
              required
            >
              {roomTypes.map((type) => (
                <MenuItem key={type.RoomTypeID} value={type.RoomTypeID}>
                  {type.TypeName} - {type.BasePrice.toLocaleString('vi-VN')}₫
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Tầng"
              type="number"
              value={formData.FloorNumber}
              onChange={(e) => setFormData({ ...formData, FloorNumber: Number(e.target.value) })}
              fullWidth
            />
            <TextField
              label="Mô tả"
              value={formData.Description}
              onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Hủy</Button>
          <Button onClick={handleCreate} variant="contained">Thêm</Button>
        </DialogActions>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cập Nhật Phòng</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Số phòng"
              value={editFormData.RoomNumber}
              onChange={(e) => setEditFormData({ ...editFormData, RoomNumber: e.target.value })}
              fullWidth
              required
            />
            <TextField
              select
              label="Loại phòng"
              value={editFormData.RoomTypeID}
              onChange={(e) => setEditFormData({ ...editFormData, RoomTypeID: Number(e.target.value) })}
              fullWidth
              required
            >
              {roomTypes.map((type) => (
                <MenuItem key={type.RoomTypeID} value={type.RoomTypeID}>
                  {type.TypeName} - {type.BasePrice.toLocaleString('vi-VN')}₫
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Tầng"
              type="number"
              value={editFormData.FloorNumber}
              onChange={(e) => setEditFormData({ ...editFormData, FloorNumber: Number(e.target.value) })}
              fullWidth
            />
            <TextField
              label="Mô tả"
              value={editFormData.Description}
              onChange={(e) => setEditFormData({ ...editFormData, Description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Hủy</Button>
          <Button onClick={handleEdit} variant="contained">Cập nhật</Button>
        </DialogActions>
      </Dialog>

      {/* STATUS DIALOG */}
      <Dialog open={openStatusDialog} onClose={() => setOpenStatusDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Cập Nhật Trạng Thái</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Phòng: <strong>{selectedRoom?.RoomNumber}</strong>
            </Alert>
            <TextField
              select
              label="Trạng thái"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              fullWidth
              required
            >
              {statusOptions.map((status) => (
                <MenuItem key={status} value={status}>
                  {getStatusText(status)}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStatusDialog(false)}>Hủy</Button>
          <Button onClick={handleUpdateStatus} variant="contained">Cập nhật</Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RoomManagementPage;