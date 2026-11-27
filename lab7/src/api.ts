import axios from 'axios';
import {
  ApiResponse,
  AuthResponse,
  Feedback,
  LoginCredentials,
  RegisterCredentials,
  User,
} from './types';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !String(error.config?.url || '').includes('/auth/login')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (error: any, fallback: string): string =>
  error?.response?.data?.message || fallback;

export const authApi = {
  login: (data: LoginCredentials) =>
    api.post<AuthResponse>('/api/auth/login', data).then((r) => r.data),
  register: (data: RegisterCredentials) =>
    api.post<AuthResponse>('/api/auth/register', data).then((r) => r.data),
  getProfile: () => api.get<ApiResponse<User>>('/api/auth/profile').then((r) => r.data),
  updateProfile: (data: Partial<User>) =>
    api.put<ApiResponse<User>>('/api/auth/profile', data).then((r) => r.data),
  logout: async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      console.warn('Ошибка при выходе:', error);
    }
  },
};

export const feedbackApi = {
  list: () => api.get<ApiResponse<Feedback[]>>('/api/feedback').then((r) => r.data),
  create: (message: string) =>
    api.post<ApiResponse<Feedback>>('/api/feedback', { message }).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/feedback/${id}`),
};
