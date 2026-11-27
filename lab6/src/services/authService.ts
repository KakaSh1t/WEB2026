import axios from 'axios';
import {
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  User,
  API_ENDPOINTS,
  ApiResponse
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, credentials);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const response = await api.get(API_ENDPOINTS.AUTH.PROFILE);
    return response.data;
  },

  updateProfile: async (userData: { fullName?: string; email?: string }): Promise<ApiResponse<User>> => {
    const response = await api.put(API_ENDPOINTS.AUTH.PROFILE, userData);
    return response.data;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.warn('Ошибка при выходе:', error);
    }
  },

  verifyToken: async (): Promise<boolean> => {
    try {
      await api.get(API_ENDPOINTS.AUTH.PROFILE);
      return true;
    } catch {
      return false;
    }
  },
};

export default api;
