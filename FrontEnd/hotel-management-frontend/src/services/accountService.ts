import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface Account {
  AccountID: number;
  Username: string;
  RoleID: number;
  RoleName: string;
  IsActive: boolean;
  CreatedDate: string;
  EmployeeID?: number;
  EmployeeName?: string;
  EmployeePhone?: string;
  EmployeeEmail?: string;
  CustomerID?: number;
  CustomerName?: string;
  CustomerPhone?: string;
  CustomerEmail?: string;
}

export interface CreateAccountData {
  Username: string;
  Password: string;
  RoleID: number;
  FullName?: string;
  PhoneNumber?: string;
  Email?: string;
}

export interface UpdateAccountData {
  FullName?: string;
  PhoneNumber?: string;
  Email?: string;
}

const accountService = {
  // Lấy tất cả tài khoản
  getAll: async (): Promise<Account[]> => {
    const response = await axios.get(`${API_URL}/accounts`);
    return response.data;
  },

  // Lấy chi tiết tài khoản
  getById: async (id: number): Promise<Account> => {
    const response = await axios.get(`${API_URL}/accounts/${id}`);
    return response.data;
  },

  // Tạo tài khoản mới (chỉ cho nhân viên)
  create: async (data: CreateAccountData): Promise<any> => {
    const response = await axios.post(`${API_URL}/accounts`, data);
    return response.data;
  },

  // Cập nhật thông tin tài khoản
  update: async (id: number, data: UpdateAccountData): Promise<any> => {
    const response = await axios.put(`${API_URL}/accounts/${id}`, data);
    return response.data;
  },

  // Xóa tài khoản
  delete: async (id: number): Promise<any> => {
    const response = await axios.delete(`${API_URL}/accounts/${id}`);
    return response.data;
  },

  // Reset mật khẩu
  resetPassword: async (id: number, newPassword: string): Promise<any> => {
    const response = await axios.patch(`${API_URL}/accounts/${id}/reset-password`, {
      NewPassword: newPassword,
    });
    return response.data;
  },

  // Kích hoạt/Vô hiệu hóa tài khoản
  toggleActive: async (id: number): Promise<any> => {
    const response = await axios.patch(`${API_URL}/accounts/${id}/toggle-active`);
    return response.data;
  },
};

export default accountService;