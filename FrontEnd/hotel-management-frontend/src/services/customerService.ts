import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface Customer {
  CustomerID: number;
  FullName: string;
  IDCardNumber?: string;
  PhoneNumber: string;
  Email?: string;
  DateOfBirth?: string;
  Address?: string;
  CreatedDate: string;
  AccountID?: number;
  Username?: string;
  CreatedByEmployee?: string;
}

export interface CreateCustomerData {
  FullName: string;
  IDCardNumber?: string;
  PhoneNumber: string;
  Email?: string;
  DateOfBirth?: string;
  Address?: string;
  CreatedByEmployeeID?: number;
}

class CustomerService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  async getAll(): Promise<Customer[]> {
    const response = await axios.get(`${API_URL}/customers`, this.getAuthHeader());
    return response.data;
  }

  async getById(id: number): Promise<Customer> {
    const response = await axios.get(`${API_URL}/customers/${id}`, this.getAuthHeader());
    return response.data;
  }

  async create(data: CreateCustomerData): Promise<any> {
    const response = await axios.post(`${API_URL}/customers`, data, this.getAuthHeader());
    return response.data;
  }

  async update(id: number, data: Partial<Customer>): Promise<any> {
    const response = await axios.put(`${API_URL}/customers/${id}`, data, this.getAuthHeader());
    return response.data;
  }

  async delete(id: number): Promise<any> {
    const response = await axios.delete(`${API_URL}/customers/${id}`, this.getAuthHeader());
    return response.data;
  }

  async search(keyword?: string): Promise<Customer[]> {
    const response = await axios.get(`${API_URL}/customers/search`, {
      ...this.getAuthHeader(),
      params: { keyword },
    });
    return response.data;
  }

  async getBookings(id: number): Promise<any[]> {
    const response = await axios.get(
      `${API_URL}/customers/${id}/bookings`,
      this.getAuthHeader()
    );
    return response.data;
  }
}

export default new CustomerService();