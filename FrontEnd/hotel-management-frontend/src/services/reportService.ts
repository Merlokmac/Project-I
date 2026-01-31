import axiosInstance from '../config/axiosConfig';

export interface RevenueStats {
  revenue: {
    TotalInvoices: number;
    TotalRevenue: number;
    UnpaidAmount: number;
    PaidInvoices: number;
    UnpaidInvoices: number;
  };
  bookings: {
    TotalBookings: number;
    ConfirmedBookings: number;
    PendingBookings: number;
    CheckedInBookings: number;
    CheckedOutBookings: number;
    CancelledBookings: number;
  };
  rooms: {
    TotalRooms: number;
    AvailableRooms: number;
    OccupiedRooms: number;
    MaintenanceRooms: number;
  };
}

export interface DailyRevenue {
  Date: string;
  TotalInvoices: number;
  TotalRevenue: number;
  PaidInvoices: number;
}

export interface MonthlyRevenue {
  Year: number;
  Month: number;
  TotalInvoices: number;
  TotalRevenue: number;
  PaidInvoices: number;
}

export interface YearlyRevenue {
  Year: number;
  Month: number;
  TotalInvoices: number;
  TotalRevenue: number;
}

export interface CustomRevenue {
  daily: DailyRevenue[];
  summary: {
    TotalInvoices: number;
    TotalRevenue: number;
    AverageRevenue: number;
    MinRevenue: number;
    MaxRevenue: number;
  };
}

export interface GenerateReportData {
  type: 'daily' | 'monthly' | 'custom';
  fromDate?: string;
  toDate?: string;
}

export interface GeneratedReport {
  data: any[];
  topRooms: {
    RoomNumber: string;
    RoomType: string;
    TotalBookings: number;
    TotalRevenue: number;
  }[];
  generatedAt: string;
}

export interface RoomTypeRevenue {
  RoomType: string;
  TotalBookings: number;
  TotalRevenue: number;
  AverageRevenue: number;
  TotalRooms: number;
}

class ReportService {
  // Thống kê doanh thu tổng quan
  async getRevenue(): Promise<RevenueStats> {
    const response = await axiosInstance.get('/reports/revenue');
    return response.data;
  }

  // Doanh thu theo ngày
  async getDailyRevenue(date?: string): Promise<DailyRevenue[]> {
    const params = date ? { date } : {};
    const response = await axiosInstance.get('/reports/revenue/daily', { params });
    return response.data;
  }

  // Doanh thu theo tháng
  async getMonthlyRevenue(year?: number, month?: number): Promise<MonthlyRevenue[]> {
    const params: any = {};
    if (year) params.year = year;
    if (month) params.month = month;
    
    const response = await axiosInstance.get('/reports/revenue/monthly', { params });
    return response.data;
  }

  // Doanh thu theo năm
  async getYearlyRevenue(year?: number): Promise<YearlyRevenue[]> {
    const params = year ? { year } : {};
    const response = await axiosInstance.get('/reports/revenue/yearly', { params });
    return response.data;
  }

  // Doanh thu theo khoảng tùy chỉnh
  async getCustomRevenue(fromDate: string, toDate: string): Promise<CustomRevenue> {
    const response = await axiosInstance.get('/reports/revenue/custom', {
      params: { fromDate, toDate },
    });
    return response.data;
  }

  // Tạo báo cáo doanh thu
  async generateReport(data: GenerateReportData): Promise<GeneratedReport> {
    const response = await axiosInstance.post('/reports/revenue/generate', data);
    return response.data;
  }

  // Thống kê theo loại phòng
  async getRevenueByRoomType(fromDate?: string, toDate?: string): Promise<RoomTypeRevenue[]> {
    const params: any = {};
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    
    const response = await axiosInstance.get('/reports/revenue/by-room-type', { params });
    return response.data;
  }
}

export default new ReportService();