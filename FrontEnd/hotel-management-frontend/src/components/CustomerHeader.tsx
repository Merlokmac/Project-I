import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Typography,
  ListItemIcon,
} from '@mui/material';
import {
  Person,
  Logout,
  Book,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

type Props = {
  fullName?: string;
  onLogout: () => void;
};

const CustomerHeader = ({ fullName, onLogout }: Props) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  return (
    <AppBar position="sticky" color="inherit" elevation={1}>
      <Toolbar sx={{ justifyContent: 'flex-end' }}>
        <IconButton onClick={e => setAnchorEl(e.currentTarget)}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            {fullName?.[0] ?? 'U'}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={() => setAnchorEl(null)}
          PaperProps={{ sx: { borderRadius: 3, minWidth: 220 } }}
        >
          <Box px={2} py={1}>
            <Typography fontWeight={700}>{fullName}</Typography>
          </Box>

          <Divider />

          <MenuItem onClick={() => navigate('/customer/profile')}>
            <ListItemIcon>
              <Person fontSize="small" />
            </ListItemIcon>
            Tài khoản
          </MenuItem>

          <MenuItem onClick={() => navigate('/customer/my-bookings')}>
            <ListItemIcon>
              <Book fontSize="small" />
            </ListItemIcon>
            Đặt phòng của tôi
          </MenuItem>

          <Divider />

          <MenuItem onClick={onLogout}>
            <ListItemIcon>
              <Logout fontSize="small" />
            </ListItemIcon>
            Đăng xuất
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default CustomerHeader;
