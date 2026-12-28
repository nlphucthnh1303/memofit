import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

const apiBaseUrl = import.meta.env.VITE_API_URL;
if (!apiBaseUrl) {
  throw new Error('Missing VITE_API_URL environment variable');
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (status === 401 && !isLoginRequest) {
      useAuthStore.getState().logout(false);
    }
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      'Lỗi kết nối máy chủ';
    const code = error.response?.data?.error?.code;
    const errorPayload = {
      message,
      code,
      status
    };
    return Promise.reject(errorPayload);
  }
);
