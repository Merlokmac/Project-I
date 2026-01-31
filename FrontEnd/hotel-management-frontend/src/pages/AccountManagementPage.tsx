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
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Lock as LockIcon,
  LockOpen as UnlockIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  Hotel as HotelIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import accountService, { Account, CreateAccountData, UpdateAccountData } from '../services/accountService';

const AccountManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openResetDialog, setOpenResetDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

  const [formData, setFormData] = useState<CreateAccountData>({
    Username: '',
    Password: '',
    RoleID: 2,
    FullName: '',
    PhoneNumber: '',
    Email: '',
  });

  const [editFormData, setEditFormData] = useState<UpdateAccountData>({
    FullName: '',
    PhoneNumber: '',
    Email: '',
  });

  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const data = await accountService.getAll();
      setAccounts(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tải dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await accountService.create(formData);
      showSnackbar('Tạo tài khoản thành công', 'success');
      setOpenDialog(false);
      resetForm();
      fetchAccounts();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi tạo tài khoản', 'error');
    }
  };

  const handleEdit = async () => {
    if (!selectedAccount) return;
    try {
      await accountService.update(selectedAccount.AccountID, editFormData);
      showSnackbar('Cập nhật thành công', 'success');
      setOpenEditDialog(false);
      fetchAccounts();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi cập nhật', 'error');
    }
  };

  const handleDelete = async (account: Account) => {
    if (!window.confirm(`Bạn có chắc muốn xóa tài khoản "${account.Username}"?`)) return;
    try {
      await accountService.delete(account.AccountID);
      showSnackbar('Xóa tài khoản thành công', 'success');
      fetchAccounts();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi xóa tài khoản', 'error');
    }
  };

  const handleToggleActive = async (account: Account) => {
    try {
      await accountService.toggleActive(account.AccountID);
      showSnackbar(
        `${account.IsActive ? 'Vô hiệu hóa' : 'Kích hoạt'} tài khoản thành công`,
        'success'
      );
      fetchAccounts();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi thay đổi trạng thái', 'error');
    }
  };

  const handleResetPassword = async () => {
    if (!selectedAccount || !newPassword) return;
    try {
      await accountService.resetPassword(selectedAccount.AccountID, newPassword);
      showSnackbar('Reset mật khẩu thành công', 'success');
      setOpenResetDialog(false);
      setNewPassword('');
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Lỗi khi reset mật khẩu', 'error');
    }
  };

  const openEditForm = (account: Account) => {
    setSelectedAccount(account);
    setEditFormData({
      FullName: account.EmployeeName || account.CustomerName || '',
      PhoneNumber: account.EmployeePhone || account.CustomerPhone || '',
      Email: account.EmployeeEmail || account.CustomerEmail || '',
    });
    setOpenEditDialog(true);
  };

  const openResetForm = (account: Account) => {
    setSelectedAccount(account);
    setNewPassword('');
    setOpenResetDialog(true);
  };

  const resetForm = () => {
    setFormData({
      Username: '',
      Password: '',
      RoleID: 2,
      FullName: '',
      PhoneNumber: '',
      Email: '',
    });
  };

  const showSnackbar = (message: string, severity: any) => {
    setSnackbar({ open: true, message, severity });
  };

  const getRoleColor = (roleName: string) => {
    switch (roleName) {
      case 'Manager':
        return 'error';
      case 'Receptionist':
        return 'primary';
      case 'Customer':
        return 'success';
      default:
        return 'default';
    }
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
                Quản Lý Tài Khoản
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Quản lý nhân viên & khách hàng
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
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h5" fontWeight={700}>
              Danh Sách Tài Khoản
            </Typography>
            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchAccounts}
              >
                Làm mới
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Thêm Tài Khoản
              </Button>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>ID</strong></TableCell>
                  <TableCell><strong>Tên đăng nhập</strong></TableCell>
                  <TableCell><strong>Vai trò</strong></TableCell>
                  <TableCell><strong>Họ tên</strong></TableCell>
                  <TableCell><strong>Điện thoại</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Trạng thái</strong></TableCell>
                  <TableCell><strong>Ngày tạo</strong></TableCell>
                  <TableCell align="center"><strong>Thao tác</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.AccountID} hover>
                    <TableCell>{account.AccountID}</TableCell>
                    <TableCell>{account.Username}</TableCell>
                    <TableCell>
                      <Chip
                        label={account.RoleName}
                        color={getRoleColor(account.RoleName)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{account.EmployeeName || account.CustomerName || '-'}</TableCell>
                    <TableCell>{account.EmployeePhone || account.CustomerPhone || '-'}</TableCell>
                    <TableCell>{account.EmployeeEmail || account.CustomerEmail || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={account.IsActive ? 'Hoạt động' : 'Khóa'}
                        color={account.IsActive ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(account.CreatedDate).toLocaleDateString('vi-VN')}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Sửa">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openEditForm(account)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Reset mật khẩu">
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => openResetForm(account)}
                        >
                          <RefreshIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={account.IsActive ? 'Khóa' : 'Mở khóa'}>
                        <IconButton
                          size="small"
                          color={account.IsActive ? 'error' : 'success'}
                          onClick={() => handleToggleActive(account)}
                        >
                          {account.IsActive ? <LockIcon fontSize="small" /> : <UnlockIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(account)}
                          disabled={account.AccountID === 1}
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

          {accounts.length === 0 && !loading && (
            <Box textAlign="center" py={6}>
              <PersonIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2, opacity: 0.3 }} />
              <Typography color="text.secondary">Chưa có tài khoản nào</Typography>
            </Box>
          )}
        </Paper>
      </Container>

      {/* CREATE DIALOG */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm Tài Khoản Mới</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Tên đăng nhập"
              value={formData.Username}
              onChange={(e) => setFormData({ ...formData, Username: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Mật khẩu"
              type="password"
              value={formData.Password}
              onChange={(e) => setFormData({ ...formData, Password: e.target.value })}
              fullWidth
              required
            />
            <TextField
              select
              label="Vai trò"
              value={formData.RoleID}
              onChange={(e) => setFormData({ ...formData, RoleID: Number(e.target.value) })}
              fullWidth
              required
            >
              <MenuItem value={1}>Manager</MenuItem>
              <MenuItem value={2}>Receptionist</MenuItem>
            </TextField>
            <TextField
              label="Họ tên"
              value={formData.FullName}
              onChange={(e) => setFormData({ ...formData, FullName: e.target.value })}
              fullWidth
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
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Hủy</Button>
          <Button onClick={handleCreate} variant="contained">Tạo</Button>
        </DialogActions>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cập Nhật Thông Tin</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Họ tên"
              value={editFormData.FullName}
              onChange={(e) => setEditFormData({ ...editFormData, FullName: e.target.value })}
              fullWidth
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
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Hủy</Button>
          <Button onClick={handleEdit} variant="contained">Cập nhật</Button>
        </DialogActions>
      </Dialog>

      {/* RESET PASSWORD DIALOG */}
      <Dialog open={openResetDialog} onClose={() => setOpenResetDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reset Mật Khẩu</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Bạn đang reset mật khẩu cho tài khoản: <strong>{selectedAccount?.Username}</strong>
            </Alert>
            <TextField
              label="Mật khẩu mới"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResetDialog(false)}>Hủy</Button>
          <Button onClick={handleResetPassword} variant="contained" color="warning">Reset</Button>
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

export default AccountManagementPage;