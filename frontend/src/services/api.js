import axios from 'axios';

const isProd = typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
const defaultApiUrl = isProd 
  ? 'https://task-flow-gqpb.onrender.com/api/v1' 
  : 'http://localhost:5001/api/v1';
let apiBaseUrl = import.meta.env.VITE_API_URL || defaultApiUrl;
if (isProd && (apiBaseUrl.includes('localhost') || apiBaseUrl.includes('127.0.0.1'))) {
  apiBaseUrl = 'https://task-flow-gqpb.onrender.com/api/v1';
}

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Track if we're already refreshing to avoid infinite loops
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor — unwrap server envelope + handle 401 refresh
api.interceptors.response.use(
  (response) => {
    // Server wraps all responses in { success, statusCode, message, data, meta }
    // Unwrap so services get the inner payload directly
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const { data: serverResponse } = await axios.post(
          `${apiBaseUrl}/auth/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );

        const newToken = serverResponse?.data?.accessToken || serverResponse?.accessToken;
        const newRefresh = serverResponse?.data?.refreshToken || serverResponse?.refreshToken;

        if (newToken) {
          localStorage.setItem('token', newToken);
          if (newRefresh) localStorage.setItem('refreshToken', newRefresh);
          api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }

        throw new Error('No token in refresh response');
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
