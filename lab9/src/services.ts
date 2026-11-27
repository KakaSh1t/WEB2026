import axios from 'axios';

import {
  LoginCredentials, RegisterCredentials, AuthResponse, User, API_ENDPOINTS, ApiResponse,
  Feedback, AdminFeedback, FeedbackForm, FeedbackOperation, UsersListResponse, UserRole, UserOperation
} from './types';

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
    if (error.response?.status === 401 && !String(error.config?.url || '').includes('/auth/login')) {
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

export const feedbackService = {

  getFeedback: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<{ data: Feedback[]; total: number; page: number; limit: number }> => {
    const response = await api.get('/api/feedback', { params });
    return response.data;
  },

  createFeedback: async (feedbackData: FeedbackForm): Promise<ApiResponse<Feedback>> => {
    const response = await api.post('/api/feedback', feedbackData);
    return response.data;
  },

  getAllFeedback: async (params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
    isRead?: string;
    isResolved?: string;
  }): Promise<{ data: AdminFeedback[]; total: number; page: number; limit: number }> => {
    const response = await api.get('/api/admin/feedback', { params });
    return response.data;
  },

  respondToFeedback: async (feedbackId: number, response: string): Promise<ApiResponse<AdminFeedback>> => {
    const responseData = await api.put(`/api/admin/feedback/${feedbackId}/respond`, { response });
    return responseData.data;
  },

  markAsRead: async (feedbackId: number, isRead: boolean): Promise<ApiResponse<void>> => {
    const response = await api.put(`/api/admin/feedback/${feedbackId}/mark-read`, { isRead });
    return response.data;
  },

  deleteFeedback: async (feedbackId: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/admin/feedback/${feedbackId}`);
    return response.data;
  },

  bulkOperation: async (operation: FeedbackOperation): Promise<ApiResponse<any>> => {
    switch (operation.type) {
      case 'markAsRead':
        return feedbackService.markAsRead(operation.feedbackId, true);
      case 'markAsUnread':
        return feedbackService.markAsRead(operation.feedbackId, false);
      case 'delete':
        return feedbackService.deleteFeedback(operation.feedbackId);
      case 'respond':
        return feedbackService.respondToFeedback(operation.feedbackId, operation.response || '');
      case 'resolve':

        return feedbackService.markAsRead(operation.feedbackId, true);
      default:
        throw new Error('Неизвестная операция');
    }
  },
};

export const feedbackUtils = {

  formatDate: (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  validateFeedbackForm: (data: FeedbackForm): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!data.message.trim()) {
      errors.push('Сообщение обязательно для заполнения');
    } else if (data.message.trim().length < 10) {
      errors.push('Сообщение должно содержать минимум 10 символов');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },
};

export const usersService = {

  getUsers: async (params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
    search?: string;
    role?: string;
    isActive?: string;
  }): Promise<UsersListResponse> => {
    const response = await api.get('/api/users', { params });
    return response.data;
  },

  updateUser: async (userId: number, data: { role?: UserRole; isActive?: boolean }): Promise<ApiResponse<User>> => {
    const response = await api.put(`/api/users/${userId}`, data);
    return response.data;
  },

  deleteUser: async (userId: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/users/${userId}`);
    return response.data;
  },

  blockUser: async (userId: number): Promise<ApiResponse<void>> => {
    const response = await api.post(`/api/users/block/${userId}`);
    return response.data;
  },

  unblockUser: async (userId: number): Promise<ApiResponse<void>> => {
    const response = await api.post(`/api/users/unblock/${userId}`);
    return response.data;
  },

  bulkOperation: async (operation: UserOperation): Promise<ApiResponse<any>> => {
    switch (operation.type) {
      case 'block':
        return usersService.blockUser(operation.userId);
      case 'unblock':
        return usersService.unblockUser(operation.userId);
      case 'delete':
        return usersService.deleteUser(operation.userId);
      case 'changeRole':
        return usersService.updateUser(operation.userId, { role: operation.newRole });
      default:
        throw new Error('Неизвестная операция');
    }
  },

  exportUsers: async (): Promise<string> => {
    const response = await api.get('/api/users/export', {
      responseType: 'blob'
    });
    return URL.createObjectURL(response.data);
  },

  importUsers: async (file: File): Promise<ApiResponse<{ imported: number; errors: string[] }>> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/api/users/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export { api };
