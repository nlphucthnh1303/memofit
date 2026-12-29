import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginUserData {
  id?: number;
  username?: string;
  email?: string;
  role?: string;
  role_id?: number | null;
  roleCode?: string;
  roleName?: string | null;
  isSuperAdmin?: boolean;
  permissions?: string[];
  isOtpVerify?: boolean;
  avatar_url?: string;
  current_streak?: number;
}

export interface LoginResponse {
  data?: {
    user?: LoginUserData;
    accessToken: string;
    refreshToken?: string;
  };
  user?: LoginUserData;
  token: string;
  accessToken?: string;
}

export interface SendOtpRequest {
  email: string;
  type?: 'REGISTER' | 'RESET_PASSWORD';
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
  type?: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface AuthApiResponse<T = unknown> {
  success?: boolean;
  data?: T;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/auth`;

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseApi}/login`, data);
  }

  sendRegisterAuthOTP(data: { email: string }): Observable<AuthApiResponse> {
    return this.http.post<AuthApiResponse>(`${this.baseApi}/send-register-otp`, data);
  }

  sendForgotAuthOTP(data: { email: string }): Observable<AuthApiResponse> {
    return this.http.post<AuthApiResponse>(`${this.baseApi}/send-forgot-otp`, data);
  }

  verifyOtp(data: VerifyOtpRequest): Observable<AuthApiResponse> {
    return this.http.post<AuthApiResponse>(`${this.baseApi}/verify-otp`, data);
  }

  resetPassword(data: ResetPasswordRequest): Observable<AuthApiResponse> {
    return this.http.post<AuthApiResponse>(`${this.baseApi}/reset-password`, data);
  }

  changePassword(data: ChangePasswordRequest): Observable<AuthApiResponse<null>> {
    return this.http.put<AuthApiResponse<null>>(`${environment.apiUrl}/users/me/password`, data);
  }

  logout(): Observable<AuthApiResponse<{ loggedOut?: boolean }>> {
    return this.http.post<AuthApiResponse<{ loggedOut?: boolean }>>(`${this.baseApi}/logout`, {});
  }
}
