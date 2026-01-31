import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  AppBar,
  Toolbar,
  Avatar,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Hotel as HotelIcon,
  Business as BusinessIcon,
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import roomTypeService, { RoomType, CreateRoomTypeData, UpdateRoomTypeData } from '../services/roomTypeService';
import Grid from '@mui/material/GridLegacy';

const RoomTypeManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

  const [formData, setFormData] = useState<CreateRoomTypeData>({
    TypeName: '',
    BasePrice: 0,
    Capacity: 1,
    Description: '',
    ImageURL: '',
  });

  const [editFormData, setEditFormData] = useState<UpdateRoomTypeData>({
    TypeName: '',
    BasePrice: 0,
    Capacity: 1,
    Description: '',
    ImageURL: '',
  });

  useEffect(() => {
    fetchRoomTypes();
  }, []);

  const fetchRoomTypes = async () => {
    try {
      setLoading(true);
      const data = await roomTypeService.getAll();
      setRoomTypes(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tải dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await roomTypeService.create(formData);
      showSnackbar('Thêm loại phòng thành công', 'success');
      setOpenDialog(false);
      resetForm();
      fetchRoomTypes();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi thêm loại phòng', 'error');
    }
  };

  const handleEdit = async () => {
    if (!selectedRoomType) return;
    try {
      await roomTypeService.update(selectedRoomType.RoomTypeID, editFormData);
      showSnackbar('Cập nhật thành công', 'success');
      setOpenEditDialog(false);
      fetchRoomTypes();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi cập nhật', 'error');
    }
  };

  const handleDelete = async (roomType: RoomType) => {
    if (!window.confirm(`Bạn có chắc muốn xóa loại phòng "${roomType.TypeName}"?`)) return;
    try {
      await roomTypeService.delete(roomType.RoomTypeID);
      showSnackbar('Xóa loại phòng thành công', 'success');
      fetchRoomTypes();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi xóa loại phòng', 'error');
    }
  };

  const openEditForm = (roomType: RoomType) => {
    setSelectedRoomType(roomType);
    setEditFormData({
      TypeName: roomType.TypeName,
      BasePrice: roomType.BasePrice,
      Capacity: roomType.Capacity,
      Description: roomType.Description || '',
      ImageURL: roomType.ImageURL || '',
    });
    setOpenEditDialog(true);
  };

  const resetForm = () => {
    setFormData({
      TypeName: '',
      BasePrice: 0,
      Capacity: 1,
      Description: '',
      ImageURL: '',
    });
  };

  const showSnackbar = (message: string, severity: any) => {
    setSnackbar({ open: true, message, severity });
  };

  return (
    <Box minHeight="100vh" sx={{ bgcolor: '#f8f9fb' }}>
      {/* HEADER */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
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
              <BusinessIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} color="white">
                Quản Lý Loại Phòng
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Quản lý loại phòng & giá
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
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h5" fontWeight={700}>
              Danh Sách Loại Phòng
            </Typography>
            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchRoomTypes}
              >
                Làm mới
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Thêm Loại Phòng
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* ROOM TYPE CARDS */}
        <Grid container spacing={3}>
          {roomTypes.map((roomType) => (
            <Grid item xs={12} sm={6} md={4} key={roomType.RoomTypeID}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                  },
                }}
              >
                {roomType.ImageURL ? (
                  <CardMedia
                    component="img"
                    height="180"
                    image={roomType.ImageURL}
                    alt={roomType.TypeName}
                  />
                ) : (
                  <Box
                    sx={{
                      height: 180,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#f5f5f5',
                    }}
                  >
                    <HotelIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                  </Box>
                )}
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="h6" fontWeight={700}>
                      {roomType.TypeName}
                    </Typography>
                    <Chip
                      label={`${roomType.TotalRooms || 0} phòng`}
                      size="small"
                      color="primary"
                    />
                  </Box>

                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <MoneyIcon fontSize="small" color="success" />
                    <Typography variant="h6" color="success.main" fontWeight={700}>
                      {roomType.BasePrice.toLocaleString('vi-VN')}₫
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      /đêm
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <PeopleIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      Sức chứa: {roomType.Capacity} người
                    </Typography>
                  </Box>

                  {roomType.Description && (
                    <Typography variant="body2" color="text.secondary" mb={2} sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}>
                      {roomType.Description}
                    </Typography>
                  )}

                  <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
                    <Chip
                      label={`Trống: ${roomType.AvailableRooms || 0}`}
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                    <Chip
                      label={`Đã đặt: ${(roomType.TotalRooms || 0) - (roomType.AvailableRooms || 0)}`}
                      size="small"
                      color="error"
                      variant="outlined"
                    />
                  </Box>

                  <Box display="flex" gap={1} justifyContent="flex-end">
                    <Tooltip title="Sửa">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => openEditForm(roomType)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(roomType)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {roomTypes.length === 0 && !loading && (
          <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <BusinessIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2, opacity: 0.3 }} />
            <Typography color="text.secondary">Chưa có loại phòng nào</Typography>
          </Paper>
        )}
      </Container>

      {/* CREATE DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm Loại Phòng Mới</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Tên loại phòng"
              value={formData.TypeName}
              onChange={(e) => setFormData({ ...formData, TypeName: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Giá cơ bản (VNĐ)"
              type="number"
              value={formData.BasePrice}
              onChange={(e) => setFormData({ ...formData, BasePrice: Number(e.target.value) })}
              fullWidth
              required
            />
            <TextField
              label="Sức chứa (người)"
              type="number"
              value={formData.Capacity}
              onChange={(e) => setFormData({ ...formData, Capacity: Number(e.target.value) })}
              fullWidth
              required
            />
            <TextField
              label="Mô tả"
              value={formData.Description}
              onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
            <TextField
              label="URL hình ảnh"
              value={formData.ImageURL}
              onChange={(e) => setFormData({ ...formData, ImageURL: e.target.value })}
              fullWidth
              placeholder="https://..."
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
        <DialogTitle>Cập Nhật Loại Phòng</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Tên loại phòng"
              value={editFormData.TypeName}
              onChange={(e) => setEditFormData({ ...editFormData, TypeName: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Giá cơ bản (VNĐ)"
              type="number"
              value={editFormData.BasePrice}
              onChange={(e) => setEditFormData({ ...editFormData, BasePrice: Number(e.target.value) })}
              fullWidth
              required
            />
            <TextField
              label="Sức chứa (người)"
              type="number"
              value={editFormData.Capacity}
              onChange={(e) => setEditFormData({ ...editFormData, Capacity: Number(e.target.value) })}
              fullWidth
              required
            />
            <TextField
              label="Mô tả"
              value={editFormData.Description}
              onChange={(e) => setEditFormData({ ...editFormData, Description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
            <TextField
              label="URL hình ảnh"
              value={editFormData.ImageURL}
              onChange={(e) => setEditFormData({ ...editFormData, ImageURL: e.target.value })}
              fullWidth
              placeholder="https://..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Hủy</Button>
          <Button onClick={handleEdit} variant="contained">Cập nhật</Button>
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

export default RoomTypeManagementPage;