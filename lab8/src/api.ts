import axios from 'axios';
import {
  ApiResponse,
  AuthResponse,
  Feedback,
  ListResponse,
  LoginCredentials,
  RegisterCredentials,
  User,
  UserRole,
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
  list: () =>
    api.get<ApiResponse<Feedback[]>>('/api/feedback', { params: { limit: 100 } }).then((r) => r.data),
  create: (message: string) =>
    api.post<ApiResponse<Feedback>>('/api/feedback', { message }).then((r) => r.data),
};

export const usersApi = {
  list: (params: Record<string, unknown>) =>
    api.get<ListResponse<User>>('/api/users', { params }).then((r) => r.data),
  update: (id: number, data: { role?: UserRole; isActive?: boolean }) => api.put(`/api/users/${id}`, data),
  remove: (id: number) => api.delete(`/api/users/${id}`),
  block: (id: number) => api.post(`/api/users/block/${id}`),
  unblock: (id: number) => api.post(`/api/users/unblock/${id}`),
};

export const adminFeedbackApi = {
  list: (params: Record<string, unknown>) =>
    api.get<ListResponse<Feedback>>('/api/admin/feedback', { params }).then((r) => r.data),
  respond: (id: number, response: string) => api.put(`/api/admin/feedback/${id}/respond`, { response }),
  markRead: (id: number, isRead: boolean) => api.put(`/api/admin/feedback/${id}/mark-read`, { isRead }),
  remove: (id: number) => api.delete(`/api/admin/feedback/${id}`),
};
