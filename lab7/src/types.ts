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

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

export type AuthResponse = ApiResponse<{ user: User; token: string }>;

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
}
