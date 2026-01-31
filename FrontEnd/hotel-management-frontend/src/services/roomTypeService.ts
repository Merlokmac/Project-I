import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface RoomType {
  RoomTypeID: number;
  TypeName: string;
  BasePrice: number;
  Capacity: number;
  Description?: string;
  ImageURL?: string;
  TotalRooms?: number;
  AvailableRooms?: number;
  OccupiedRooms?: number;
  ReservedRooms?: number;
  MaintenanceRooms?: number;
  CleaningRooms?: number;
  Rooms?: any[];
}

export interface CreateRoomTypeData {
  TypeName: string;
  BasePrice: number;
  Capacity: number;
  Description?: string;
  ImageURL?: string;
}

export interface UpdateRoomTypeData {
  TypeName?: string;
  BasePrice?: number;
  Capacity?: number;
  Description?: string;
  ImageURL?: string;
}

// Helper function để lấy token từ localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

// Helper function để tạo config với token
const getAuthConfig = () => {
  const token = getAuthToken();
  return {
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    }
  };
};

const roomTypeService = {
  // Lấy tất cả loại phòng (Public - không cần token)
  getAll: async (): Promise<RoomType[]> => {
    const response = await axios.get(`${API_URL}/room-types`);
    return response.data;
  },

  // Lấy chi tiết loại phòng (Public - không cần token)
  getById: async (id: number): Promise<RoomType> => {
    const response = await axios.get(`${API_URL}/room-types/${id}`);
    return response.data;
  },

  // Tạo loại phòng mới (Cần token Admin)
  create: async (data: CreateRoomTypeData): Promise<any> => {
    const response = await axios.post(
      `${API_URL}/room-types`, 
      data,
      getAuthConfig()
    );
    return response.data;
  },

  // Cập nhật loại phòng (Cần token Admin)
  update: async (id: number, data: UpdateRoomTypeData): Promise<any> => {
    const response = await axios.put(
      `${API_URL}/room-types/${id}`, 
      data,
      getAuthConfig()
    );
    return response.data;
  },

  // Xóa loại phòng (Cần token Admin)
  delete: async (id: number): Promise<any> => {
    const response = await axios.delete(
      `${API_URL}/room-types/${id}`,
      getAuthConfig()
    );
    return response.data;
  },
};

export default roomTypeService;