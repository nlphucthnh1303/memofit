import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface AdminPermission {
  id: number;
  role_id: number;
  module: string;
  action: string;
}

export interface AdminRole {
  id: number;
  role_code: string;
  name: string;
  description?: string;
  is_system: boolean;
  admin_permissions?: AdminPermission[];
}

@Injectable({
  providedIn: 'root'
})
export class RbacService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/rbac`;

  getRoles(): Observable<ApiResponse<AdminRole[]>> {
    return this.http.get<ApiResponse<AdminRole[]>>(`${this.baseApi}/roles`);
  }

  getRoleById(id: number): Observable<ApiResponse<AdminRole>> {
    return this.http.get<ApiResponse<AdminRole>>(`${this.baseApi}/roles/${id}`);
  }

  createRole(data: { role_code: string; name: string; description?: string }): Observable<ApiResponse<AdminRole>> {
    return this.http.post<ApiResponse<AdminRole>>(`${this.baseApi}/roles`, data);
  }

  updateRolePermissions(roleId: number, permissions: { module: string; action: string }[]): Observable<ApiResponse<AdminRole>> {
    return this.http.put<ApiResponse<AdminRole>>(`${this.baseApi}/roles/${roleId}/permissions`, { permissions });
  }
}
