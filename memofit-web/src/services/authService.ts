import { apiClient } from './apiClient';

export interface AuthResponse {
  success: boolean;
  data: {
    user: {
      id: number;
      username: string;
      email: string;
      role: string;
      avatar_url?: string;
      current_streak?: number;
    };
    accessToken: string;
    refreshToken: string;
  };
}

export const authService = {
  login: async (payload: { email: string; password: string }): Promise<AuthResponse> => {
    return (await apiClient.post('/auth/login', payload)) as unknown as AuthResponse;
  },

  register: async (payload: { username: string; email: string; password: string }): Promise<AuthResponse> => {
    return (await apiClient.post('/auth/register', payload)) as unknown as AuthResponse;
  },

  sendOtp: async (email: string, type: 'REGISTER' | 'RESET_PASSWORD' = 'REGISTER') => {
    return await apiClient.post('/auth/otp/send', { email, type });
  },

  verifyOtp: async (email: string, otp: string, type: 'REGISTER' | 'RESET_PASSWORD' = 'REGISTER'): Promise<AuthResponse> => {
    return (await apiClient.post('/auth/otp/verify', { email, otp, type })) as unknown as AuthResponse;
  },

  resetPassword: async (payload: { email: string; password: string; otp: string }) => {
    return await apiClient.post('/auth/reset-password', payload);
  },

  getMe: async () => {
    return await apiClient.get('/auth/me');
  },

  logout: async () => {
    return await apiClient.post('/auth/logout');
  }
};
