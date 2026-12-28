import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Users } from '../models/users.model';
import { ApiResponse } from '../models/api-response.model';
import { UserProfileDetail, UserProfileItem } from '../models/user-profile.model';

export interface AccountCreatePayload {
  username: string;
  email: string;
  password: string;
  role?: string;
  role_id?: number | null;
  status?: string;
  phone_number?: string | null;
}

export interface AccountUpdatePayload {
  username?: string;
  email?: string;
  role?: string;
  role_id?: number | null;
  status?: string;
  phone_number?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}`;

  getUsers(): Observable<ApiResponse<UserProfileItem[]>> {
    return this.http.get<ApiResponse<UserProfileItem[]>>(`${this.baseApi}/users`);
  }

  getUsersPage(params: {
    page: number;
    limit: number;
    status?: string;
    search?: string;
    type?: string;
    role?: string;
    plan_code?: string;
    joined_days?: number;
  }): Observable<ApiResponse<UserProfileItem[]>> {
    let httpParams = new HttpParams().set('page', params.page).set('limit', params.limit);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.type) httpParams = httpParams.set('type', params.type);
    if (params.role) httpParams = httpParams.set('role', params.role);
    if (params.plan_code) httpParams = httpParams.set('plan_code', params.plan_code);
    if (params.joined_days && params.joined_days > 0) httpParams = httpParams.set('joined_days', params.joined_days);
    return this.http.get<ApiResponse<UserProfileItem[]>>(`${this.baseApi}/users`, { params: httpParams });
  }

  createAccount(data: AccountCreatePayload): Observable<ApiResponse<UserProfileItem>> {
    return this.http.post<ApiResponse<UserProfileItem>>(`${this.baseApi}/users`, data);
  }

  updateAccount(id: number, data: AccountUpdatePayload): Observable<ApiResponse<UserProfileItem>> {
    return this.http.put<ApiResponse<UserProfileItem>>(`${this.baseApi}/users/${id}`, data);
  }

  sendPasswordReset(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.post<ApiResponse<{ message?: string }>>(`${this.baseApi}/users/${id}/password-reset`, {});
  }

  getUser(id: number): Observable<ApiResponse<UserProfileDetail>> {
    return this.http.get<ApiResponse<UserProfileDetail>>(`${this.baseApi}/users/${id}`);
  }

  createUser(data: Users): Observable<ApiResponse<UserProfileItem>> {
    return this.http.post<ApiResponse<UserProfileItem>>(`${this.baseApi}/users`, data);
  }

  updateUser(data: Users, id: number): Observable<ApiResponse<UserProfileItem>> {
    return this.http.put<ApiResponse<UserProfileItem>>(`${this.baseApi}/users/${id}`, data);
  }

  updateOtpVerifyById(data: { isOtpVerify: boolean }, id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.put<ApiResponse<{ message?: string }>>(`${this.baseApi}/users/${id}/otp-verify-id`, data);
  }

  updateOtpVerifyByEmail(data: { isOtpVerify: boolean }, email: string): Observable<ApiResponse<{ message?: string }>> {
    return this.http.put<ApiResponse<{ message?: string }>>(`${this.baseApi}/users/${email}/otp-verify-email`, data);
  }

  deleteUser(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/users/${id}`);
  }

  resetUserData(): Observable<ApiResponse<{ message?: string }>> {
    return this.http.post<ApiResponse<{ message?: string }>>(`${this.baseApi}/users/reset-data`, {});
  }
}
