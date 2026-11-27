import axios from 'axios';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  fullName?: string;
  role?: string;
  createdAt: string;
}

export interface Feedback {
  id: number;
  message: string;
  createdAt: string;
  user: User;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterData extends Credentials {
  name: string;
}

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getErrorMessage = (error: any, fallback: string): string =>
  error?.response?.data?.message || fallback;

type Session = { user: User; token: string };

export const authApi = {
  login: (data: Credentials) =>
    api.post<{ data: Session }>('/api/auth/login', data).then((res) => res.data.data),

  register: (data: RegisterData) =>
    api.post<{ data: Session }>('/api/auth/register', data).then((res) => res.data.data),

  getProfile: () =>
    api.get<{ data: User }>('/api/auth/profile').then((res) => res.data.data),

  updateProfile: (data: Partial<User>) =>
    api.put<{ data: User }>('/api/auth/profile', data).then((res) => res.data.data),

  logout: () => api.post('/api/auth/logout').catch(() => undefined),
};

export const feedbackApi = {
  getAll: () =>
    api
      .get<{ data: Feedback[] }>('/api/feedback', { params: { limit: 100 } })
      .then((res) => res.data.data),

  create: (message: string) =>
    api.post<{ data: Feedback }>('/api/feedback', { message }).then((res) => res.data.data),

  remove: (id: number) => api.delete(`/api/feedback/${id}`),
};
