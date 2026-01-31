import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Tạo axios instance
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Tự động thêm token vào mỗi request
axiosInstance.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage
    const token = localStorage.getItem('token');
    
    // Nếu có token, thêm vào header Authorization
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log('Request:', {
      method: config.method,
      url: config.url,
      hasToken: !!token
    });
    
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor - Xử lý lỗi token
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Xử lý lỗi 401 (Unauthorized) - Token không hợp lệ hoặc không có token
      if (error.response.status === 401) {
        console.error('Token không hợp lệ hoặc đã hết hạn');
        
        // Xóa token và chuyển về trang đăng nhập
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Chỉ redirect nếu không phải đang ở trang login
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
      
      // Xử lý lỗi 403 (Forbidden) - Không có quyền truy cập
      if (error.response.status === 403) {
        console.error('Không có quyền truy cập:', error.response.data.message);
      }
      
      console.error('Response Error:', {
        status: error.response.status,
        message: error.response.data.message || error.message,
        url: error.config.url
      });
    } else {
      console.error('Network Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;