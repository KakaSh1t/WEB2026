export interface User {
  id: number;
  name: string;
  username?: string;
  email: string;
  phone?: string;
  fullName?: string;
  avatar?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  data: {
    user: User;
    token: string;
    message?: string;
  };
  message?: string;
  success?: boolean;
}

export interface Feedback {
  id: number;
  message: string;
  createdAt: string;
  user: User;
}

export interface FeedbackForm {
  message: string;
}

export interface FeedbackState {
  feedback: Feedback[];
  loading: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error: string;
}

export interface BaseAction {
  type: string;
  payload?: any;
}

export interface AsyncAction extends BaseAction {
  type: string;
  payload?: any;
  meta?: {
    arg: any;
    requestId: string;
    requestStatus: 'pending' | 'fulfilled' | 'rejected';
  };
  error?: any;
}

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    PROFILE: '/api/auth/profile',
  },
  FEEDBACK: {
    LIST: '/api/feedback',
    CREATE: '/api/feedback',
    UPDATE: '/api/feedback',
    DELETE: '/api/feedback',
  },
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
} as const;
