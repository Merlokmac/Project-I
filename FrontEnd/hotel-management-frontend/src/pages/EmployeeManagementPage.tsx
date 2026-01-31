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
  AppBar,
  Toolbar,
  Avatar,
  Tooltip,
  Alert,
  Snackbar,
  InputAdornment,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  Hotel as HotelIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import employeeService, { Employee, CreateEmployeeData, UpdateEmployeeData } from '../services/employeeService';

const EmployeeManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

  const [formData, setFormData] = useState<CreateEmployeeData>({
    FullName: '',
    PhoneNumber: '',
    Email: '',
    HireDate: new Date().toISOString().split('T')[0],
  });

  const [editFormData, setEditFormData] = useState<UpdateEmployeeData>({
    FullName: '',
    PhoneNumber: '',
    Email: '',
    HireDate: '',
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await employeeService.getAll();
      setEmployees(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tải dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await employeeService.search(searchKeyword);
      setEmployees(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tìm kiếm', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await employeeService.create(formData);
      showSnackbar('Thêm nhân viên thành công', 'success');
      setOpenDialog(false);
      resetForm();
      fetchEmployees();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi thêm nhân viên', 'error');
    }
  };

  const handleEdit = async () => {
    if (!selectedEmployee) return;
    try {
      await employeeService.update(selectedEmployee.EmployeeID, editFormData);
      showSnackbar('Cập nhật thành công', 'success');
      setOpenEditDialog(false);
      fetchEmployees();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi cập nhật', 'error');
    }
  };

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`Bạn có chắc muốn xóa nhân viên "${employee.FullName}"?`)) return;
    try {
      await employeeService.delete(employee.EmployeeID);
      showSnackbar('Xóa nhân viên thành công', 'success');
      fetchEmployees();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi xóa nhân viên', 'error');
    }
  };

  const handleToggleStatus = async (employee: Employee) => {
    try {
      await employeeService.updateStatus(employee.EmployeeID, !employee.IsActive);
      showSnackbar(
        `${!employee.IsActive ? 'Kích hoạt' : 'Vô hiệu hóa'} nhân viên thành công`,
        'success'
      );
      fetchEmployees();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi thay đổi trạng thái', 'error');
    }
  };

  const openEditForm = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditFormData({
      FullName: employee.FullName,
      PhoneNumber: employee.PhoneNumber || '',
      Email: employee.Email || '',
      HireDate: employee.HireDate.split('T')[0],
    });
    setOpenEditDialog(true);
  };

  const resetForm = () => {
    setFormData({
      FullName: '',
      PhoneNumber: '',
      Email: '',
      HireDate: new Date().toISOString().split('T')[0],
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
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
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
              <PersonIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} color="white">
                Quản Lý Nhân Viên
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Quản lý thông tin nhân viên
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
          {/* SEARCH & ACTIONS */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2}>
            <TextField
              placeholder="Tìm kiếm nhân viên..."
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
              sx={{ width: 400 }}
              size="small"
            />
            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchEmployees}
              >
                Làm mới
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Thêm Nhân Viên
              </Button>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>ID</strong></TableCell>
                  <TableCell><strong>Họ tên</strong></TableCell>
                  <TableCell><strong>Điện thoại</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Ngày vào làm</strong></TableCell>
                  <TableCell><strong>Vai trò</strong></TableCell>
                  <TableCell><strong>Trạng thái</strong></TableCell>
                  <TableCell align="center"><strong>Thao tác</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.EmployeeID} hover>
                    <TableCell>{employee.EmployeeID}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                          {employee.FullName.charAt(0)}
                        </Avatar>
                        {employee.FullName}
                      </Box>
                    </TableCell>
                    <TableCell>{employee.PhoneNumber || '-'}</TableCell>
                    <TableCell>{employee.Email || '-'}</TableCell>
                    <TableCell>
                      {new Date(employee.HireDate).toLocaleDateString('vi-VN')}
                    </TableCell>
                    <TableCell>
                      {employee.RoleName && (
                        <Chip
                          label={employee.RoleName}
                          color={employee.RoleName === 'Manager' ? 'error' : 'primary'}
                          size="small"
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={employee.IsActive ? 'Hoạt động' : 'Nghỉ việc'}
                        color={employee.IsActive ? 'success' : 'error'}
                        size="small"
                        icon={employee.IsActive ? <ActiveIcon /> : <InactiveIcon />}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Sửa">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openEditForm(employee)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={employee.IsActive ? 'Vô hiệu hóa' : 'Kích hoạt'}>
                        <IconButton
                          size="small"
                          color={employee.IsActive ? 'error' : 'success'}
                          onClick={() => handleToggleStatus(employee)}
                        >
                          {employee.IsActive ? <InactiveIcon fontSize="small" /> : <ActiveIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(employee)}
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

          {employees.length === 0 && !loading && (
            <Box textAlign="center" py={6}>
              <PersonIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2, opacity: 0.3 }} />
              <Typography color="text.secondary">Chưa có nhân viên nào</Typography>
            </Box>
          )}
        </Paper>
      </Container>

      {/* CREATE DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm Nhân Viên Mới</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Họ tên"
              value={formData.FullName}
              onChange={(e) => setFormData({ ...formData, FullName: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Số điện thoại"
              value={formData.PhoneNumber}
              onChange={(e) => setFormData({ ...formData, PhoneNumber: e.target.value })}
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={formData.Email}
              onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              fullWidth
            />
            <TextField
              label="Ngày vào làm"
              type="date"
              value={formData.HireDate}
              onChange={(e) => setFormData({ ...formData, HireDate: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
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
        <DialogTitle>Cập Nhật Nhân Viên</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Họ tên"
              value={editFormData.FullName}
              onChange={(e) => setEditFormData({ ...editFormData, FullName: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Số điện thoại"
              value={editFormData.PhoneNumber}
              onChange={(e) => setEditFormData({ ...editFormData, PhoneNumber: e.target.value })}
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={editFormData.Email}
              onChange={(e) => setEditFormData({ ...editFormData, Email: e.target.value })}
              fullWidth
            />
            <TextField
              label="Ngày vào làm"
              type="date"
              value={editFormData.HireDate}
              onChange={(e) => setEditFormData({ ...editFormData, HireDate: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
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

export default EmployeeManagementPage;