import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Users } from '../models/users.model';
import { ApiResponse } from '../models/api-response.model';
import { UserProfileDetail, UserProfileItem } from '../models/user-profile.model';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}`;

  getUsers(): Observable<ApiResponse<UserProfileItem[]>> {
    return this.http.get<ApiResponse<UserProfileItem[]>>(`${this.baseApi}/users`);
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
