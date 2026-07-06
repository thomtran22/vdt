import axios from 'axios';

// Khởi tạo instance Axios kết nối tới Backend Spring Boot cổng 8081
const api = axios.create({
  baseURL: 'http://localhost:8081/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor tự động đính kèm Token JWT vào Header của mọi Request gửi đi
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor bắt lỗi phản hồi (nếu token hết hạn hoặc không hợp lệ -> chuyển về Login)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Kiểm tra xem request bị lỗi có phải là request gửi tới API đăng nhập không
        const isLoginApi = error.config?.url?.includes('/auth/tokens');

        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            // Nếu SAI tên đăng nhập/mật khẩu thì KHÔNG reload trang, để component tự xử lý hiển thị lỗi
            if (isLoginApi) {
                return Promise.reject(error);
            }

            // Token hết hạn hoặc sai quyền ở các trang khác -> Xóa bộ nhớ và tự động logout
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
