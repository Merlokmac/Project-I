import React from 'react';
import { Chip } from '@mui/material';

interface StatusBadgeProps {
  status: string;
  size?: 'small' | 'medium';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'small' }) => {
  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
      case 'đã xác nhận':
        return { label: 'Đã xác nhận', color: 'success' as const };
      
      case 'pending':
      case 'chờ xác nhận':
        return { label: 'Chờ xác nhận', color: 'warning' as const };
      
      case 'checkedin':
      case 'đã nhận phòng':
      case 'đang ở':
        return { label: 'Đã nhận phòng', color: 'info' as const };
      
      case 'checkedout':
      case 'đã trả phòng':
        return { label: 'Đã trả phòng', color: 'default' as const };
      
      case 'cancelled':
      case 'đã hủy':
        return { label: 'Đã hủy', color: 'error' as const };
      
      case 'completed':
      case 'hoàn thành':
        return { label: 'Hoàn thành', color: 'success' as const };
      
      case 'paid':
      case 'đã thanh toán':
        return { label: 'Đã thanh toán', color: 'success' as const };
      
      case 'unpaid':
      case 'chưa thanh toán':
        return { label: 'Chưa thanh toán', color: 'error' as const };
      
      case 'available':
      case 'trống':
        return { label: 'Trống', color: 'success' as const };
      
      case 'occupied':
      case 'đã đặt':
        return { label: 'Đã đặt', color: 'info' as const };
      
      case 'maintenance':
      case 'bảo trì':
        return { label: 'Bảo trì', color: 'warning' as const };
      
      default:
        return { label: status, color: 'default' as const };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      sx={{
        fontWeight: 500,
        textTransform: 'none',
      }}
    />
  );
};

export default StatusBadge;