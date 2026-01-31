import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface Employee {
  EmployeeID: number;
  FullName: string;
  PhoneNumber?: string;
  Email?: string;
  HireDate: string;
  IsActive: boolean;
  AccountID?: number;
  Username?: string;
  RoleName?: string;
  RoleID?: number;
  AccountIsActive?: boolean;
}

export interface CreateEmployeeData {
  FullName: string;
  PhoneNumber?: string;
  Email?: string;
  AccountID?: number;
  HireDate?: string;
}

export interface UpdateEmployeeData {
  FullName: string;
  PhoneNumber?: string;
  Email?: string;
  HireDate?: string;
}

const employeeService = {
  // Lấy tất cả nhân viên
  getAll: async (): Promise<Employee[]> => {
    const response = await axios.get(`${API_URL}/employees`);
    return response.data;
  },

  // Lấy chi tiết nhân viên
  getById: async (id: number): Promise<Employee> => {
    const response = await axios.get(`${API_URL}/employees/${id}`);
    return response.data;
  },

  // Tạo nhân viên mới
  create: async (data: CreateEmployeeData): Promise<any> => {
    const response = await axios.post(`${API_URL}/employees`, data);
    return response.data;
  },

  // Cập nhật thông tin nhân viên
  update: async (id: number, data: UpdateEmployeeData): Promise<any> => {
    const response = await axios.put(`${API_URL}/employees/${id}`, data);
    return response.data;
  },

  // Cập nhật trạng thái nhân viên
  updateStatus: async (id: number, isActive: boolean): Promise<any> => {
    const response = await axios.patch(`${API_URL}/employees/${id}/status`, {
      IsActive: isActive,
    });
    return response.data;
  },

  // Xóa nhân viên
  delete: async (id: number): Promise<any> => {
    const response = await axios.delete(`${API_URL}/employees/${id}`);
    return response.data;
  },

  // Tìm kiếm nhân viên
  search: async (keyword?: string, isActive?: boolean): Promise<Employee[]> => {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (isActive !== undefined) params.append('isActive', isActive.toString());

    const response = await axios.get(`${API_URL}/employees/search?${params.toString()}`);
    return response.data;
  },
};

export default employeeService;