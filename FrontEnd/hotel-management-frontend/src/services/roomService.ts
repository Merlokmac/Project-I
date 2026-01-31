import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL  || 'http://localhost:8000/api';

export interface Room {
  RoomID: number;
  RoomNumber: string;
  FloorNumber?: number;
  Status: 'Available' | 'Occupied' | 'Reserved' | 'Maintenance' | 'Cleaning';
  Description?: string;
  LastUpdated?: string;
  RoomTypeID: number;
  TypeName: string;
  BasePrice: number;
  Capacity: number;
  TypeDescription?: string;
  ImageURL?: string;
}

export interface CreateRoomData {
  RoomNumber: string;
  RoomTypeID: number;
  FloorNumber?: number;
  Description?: string;
}

export interface UpdateRoomData {
  RoomNumber: string;
  RoomTypeID: number;
  FloorNumber?: number;
  Description?: string;
}

const roomService = {
  // Lấy tất cả phòng
  getAll: async (): Promise<Room[]> => {
    const response = await axios.get(`${API_URL}/rooms`);
    return response.data;
  },

  // Lấy chi tiết phòng
  getById: async (id: number): Promise<Room> => {
    const response = await axios.get(`${API_URL}/rooms/${id}`);
    return response.data;
  },

  // Tạo phòng mới
  create: async (data: CreateRoomData): Promise<any> => {
    const response = await axios.post(`${API_URL}/rooms`, data);
    return response.data;
  },

  // Cập nhật thông tin phòng
  update: async (id: number, data: UpdateRoomData): Promise<any> => {
    const response = await axios.put(`${API_URL}/rooms/${id}`, data);
    return response.data;
  },

  // Cập nhật trạng thái phòng
  updateStatus: async (id: number, status: string): Promise<any> => {
    const response = await axios.patch(`${API_URL}/rooms/${id}/status`, {
      Status: status,
    });
    return response.data;
  },

  // Xóa phòng
  delete: async (id: number): Promise<any> => {
    const response = await axios.delete(`${API_URL}/rooms/${id}`);
    return response.data;
  },

  // Tìm kiếm phòng
  search: async (params: {
    keyword?: string;
    roomTypeId?: number;
    status?: string;
    floorNumber?: number;
  }): Promise<Room[]> => {
    const queryParams = new URLSearchParams();
    if (params.keyword) queryParams.append('keyword', params.keyword);
    if (params.roomTypeId) queryParams.append('roomTypeId', params.roomTypeId.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.floorNumber) queryParams.append('floorNumber', params.floorNumber.toString());

    const response = await axios.get(`${API_URL}/rooms/search?${queryParams.toString()}`);
    return response.data;
  },

  // Lấy phòng trống theo ngày
  getAvailable: async (checkInDate: string, checkOutDate: string, roomTypeId?: number): Promise<Room[]> => {
    const params = new URLSearchParams({
      checkInDate,
      checkOutDate,
    });
    if (roomTypeId) params.append('roomTypeId', roomTypeId.toString());

    const response = await axios.get(`${API_URL}/rooms/available?${params.toString()}`);
    return response.data;
  },

  // Lấy phòng theo loại
  getByType: async (typeId: number): Promise<Room[]> => {
    const response = await axios.get(`${API_URL}/rooms/by-type/${typeId}`);
    return response.data;
  },

  // Lấy phòng theo tầng
  getByFloor: async (floor: number): Promise<Room[]> => {
    const response = await axios.get(`${API_URL}/rooms/by-floor/${floor}`);
    return response.data;
  },

  // Thống kê tình trạng phòng
  getStatistics: async (): Promise<any> => {
    const response = await axios.get(`${API_URL}/rooms/statistics`);
    return response.data;
  },
};

export default roomService;