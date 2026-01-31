import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface Booking {
  BookingID: number;
  CustomerID: number;
  RoomID: number;
  CheckInDate: string;
  CheckOutDate: string;
  TotalPrice: number;
  Status: 'Pending' | 'Confirmed' | 'CheckedIn' | 'CheckedOut' | 'Cancelled' | 'Completed';
  Notes?: string;
  CreatedAt: string;
  CustomerName: string;
  CustomerEmail: string;
  CustomerPhone: string;
  RoomNumber: string;
  BookingDate: string;
  RoomType?: string;
  PricePerNight?: number;
  SpecialRequests: string;
  TotalRoomCharge: number;
  NumberOfGuests: string
}

export interface CreateBookingDto {
  CustomerID: number;
  RoomID: number;
  CheckInDate: string;
  CheckOutDate: string;
  TotalPrice: number;
  Status?: string;
  Notes?: string;
}

export interface UpdateBookingDto {
  CheckInDate?: string;
  CheckOutDate?: string;
  TotalPrice?: number;
  Status?: string;
  Notes?: string;
}

class BookingService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  async getAll(): Promise<Booking[]> {
    const response = await axios.get(`${API_URL}/bookings`, this.getAuthHeader());
    return response.data;
  }

  async getById(id: number): Promise<Booking> {
    const response = await axios.get(`${API_URL}/bookings/${id}`, this.getAuthHeader());
    return response.data;
  }

  async create(data: CreateBookingDto): Promise<{ message: string; BookingID: number }> {
    const response = await axios.post(`${API_URL}/bookings`, data, this.getAuthHeader());
    return response.data;
  }

  async update(id: number, data: UpdateBookingDto): Promise<{ message: string }> {
    const response = await axios.put(`${API_URL}/bookings/${id}`, data, this.getAuthHeader());
    return response.data;
  }

  async delete(id: number): Promise<{ message: string }> {
    const response = await axios.delete(`${API_URL}/bookings/${id}`, this.getAuthHeader());
    return response.data;
  }

  async cancel(id: number): Promise<{ message: string }> {
    const response = await axios.patch(`${API_URL}/bookings/${id}/cancel`, {}, this.getAuthHeader());
    return response.data;
  }

  async confirm(id: number): Promise<{ message: string }> {
    const response = await axios.patch(`${API_URL}/bookings/${id}/confirm`, {}, this.getAuthHeader());
    return response.data;
  }

  async checkin(id: number): Promise<{ message: string }> {
    const response = await axios.patch(`${API_URL}/bookings/${id}/checkin`, {}, this.getAuthHeader());
    return response.data;
  }

  async checkout(id: number): Promise<{ message: string }> {
    const response = await axios.patch(`${API_URL}/bookings/${id}/checkout`, {}, this.getAuthHeader());
    return response.data;
  }

  async search(params: {
    keyword?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
  }): Promise<Booking[]> {
    const queryString = new URLSearchParams(params as any).toString();
    const response = await axios.get(`${API_URL}/bookings/search?${queryString}`, this.getAuthHeader());
    return response.data;
  }

  async getByCustomer(customerId: number): Promise<Booking[]> {
    const response = await axios.get(`${API_URL}/bookings/by-customer/${customerId}`, this.getAuthHeader());
    return response.data;
  }

  async getByRoom(roomId: number): Promise<Booking[]> {
    const response = await axios.get(`${API_URL}/bookings/by-room/${roomId}`, this.getAuthHeader());
    return response.data;
  }

  async getByStatus(status: string): Promise<Booking[]> {
    const response = await axios.get(`${API_URL}/bookings/by-status/${status}`, this.getAuthHeader());
    return response.data;
  }

  async getToday(): Promise<Booking[]> {
    const response = await axios.get(`${API_URL}/bookings/today`, this.getAuthHeader());
    return response.data;
  }

  async getUpcoming(): Promise<Booking[]> {
    const response = await axios.get(`${API_URL}/bookings/upcoming`, this.getAuthHeader());
    return response.data;
  }
}

export default new BookingService();
