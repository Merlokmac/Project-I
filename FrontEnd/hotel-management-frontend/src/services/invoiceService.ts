import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface Invoice {
  InvoiceID: number;
  BookingID: number;
  TotalAmount: number;
  PaymentStatus: string;
  PaymentMethod?: string;
  PaymentDate?: string;
  CreatedAt: string;
  Notes?: string;
  CheckInDate: string;
  CheckOutDate: string;
  CustomerID?: number;
  CustomerName: string;
  CustomerEmail?: string;
  CustomerPhone: string;
  CustomerAddress?: string;
  RoomNumber: string;
  RoomType?: string;
  PricePerNight?: number;
  Services?: InvoiceServiceModel[];
}

export interface InvoiceServiceModel {
  ServiceID: number;
  ServiceName: string;
  Quantity: number;
  ServicePrice: number;
  TotalPrice: number;
}

export interface CreateInvoiceData {
  BookingID: number;
  TotalAmount: number;
  PaymentStatus?: string;
  Notes?: string;
}

class InvoiceService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  async getAll(): Promise<Invoice[]> {
    const response = await axios.get(`${API_URL}/invoices`, this.getAuthHeader());
    return response.data;
  }

  async getById(id: number): Promise<Invoice> {
    const response = await axios.get(`${API_URL}/invoices/${id}`, this.getAuthHeader());
    return response.data;
  }

  async create(data: CreateInvoiceData): Promise<any> {
    const response = await axios.post(`${API_URL}/invoices`, data, this.getAuthHeader());
    return response.data;
  }

  async update(id: number, data: Partial<Invoice>): Promise<any> {
    const response = await axios.put(`${API_URL}/invoices/${id}`, data, this.getAuthHeader());
    return response.data;
  }

  async delete(id: number): Promise<any> {
    const response = await axios.delete(`${API_URL}/invoices/${id}`, this.getAuthHeader());
    return response.data;
  }

  async getByBooking(bookingId: number): Promise<Invoice> {
    const response = await axios.get(
      `${API_URL}/invoices/booking/${bookingId}`,
      this.getAuthHeader()
    );
    return response.data;
  }

  async payment(id: number, paymentMethod: string, paymentDate?: string): Promise<any> {
    const response = await axios.post(
      `${API_URL}/invoices/${id}/payment`,
      {
        PaymentMethod: paymentMethod,
        PaymentDate: paymentDate || new Date().toISOString(),
      },
      this.getAuthHeader()
    );
    return response.data;
  }

  async print(id: number): Promise<Invoice> {
    const response = await axios.get(`${API_URL}/invoices/${id}/print`, this.getAuthHeader());
    return response.data;
  }

  async search(params: {
    keyword?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
  }): Promise<Invoice[]> {
    const response = await axios.get(`${API_URL}/invoices/search`, {
      ...this.getAuthHeader(),
      params,
    });
    return response.data;
  }

  async getUnpaid(): Promise<Invoice[]> {
    const response = await axios.get(`${API_URL}/invoices/unpaid`, this.getAuthHeader());
    return response.data;
  }

  async getByCustomer(customerId: number): Promise<Invoice[]> {
    const response = await axios.get(
      `${API_URL}/invoices/customer/${customerId}`,
      this.getAuthHeader()
    );
    return response.data;
  }
}

export default new InvoiceService();