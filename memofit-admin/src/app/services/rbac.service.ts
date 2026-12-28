import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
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

export interface MyPermissionsPayload {
  userId: number;
  role: string;
  role_id: number | null;
  roleCode: string;
  roleName: string | null;
  isSuperAdmin: boolean;
  permissions: string[];
}

@Injectable({
  providedIn: 'root'
})
export class RbacService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/rbac`;

  readonly currentPermissions = signal<MyPermissionsPayload | null>(null);

  getMyPermissions(): Observable<ApiResponse<MyPermissionsPayload>> {
    return this.http.get<ApiResponse<MyPermissionsPayload>>(`${this.baseApi}/my-permissions`).pipe(
      tap((res) => {
        if (res?.data) {
          this.currentPermissions.set(res.data);
        }
      })
    );
  }

  getRoles(): Observable<ApiResponse<AdminRole[]>> {
    return this.http.get<ApiResponse<AdminRole[]>>(`${this.baseApi}/roles`);
  }

  getRoleById(id: number): Observable<ApiResponse<AdminRole>> {
    return this.http.get<ApiResponse<AdminRole>>(`${this.baseApi}/roles/${id}`);
  }

  createRole(data: { role_code: string; name: string; description?: string }): Observable<ApiResponse<AdminRole>> {
    return this.http.post<ApiResponse<AdminRole>>(`${this.baseApi}/roles`, data);
  }

  updateRole(id: number, data: { name?: string; description?: string }): Observable<ApiResponse<AdminRole>> {
    return this.http.put<ApiResponse<AdminRole>>(`${this.baseApi}/roles/${id}`, data);
  }

  deleteRole(id: number): Observable<ApiResponse<{ deleted: boolean }>> {
    return this.http.delete<ApiResponse<{ deleted: boolean }>>(`${this.baseApi}/roles/${id}`);
  }

  updateRolePermissions(roleId: number, permissions: { module: string; action: string }[]): Observable<ApiResponse<AdminRole>> {
    return this.http.put<ApiResponse<AdminRole>>(`${this.baseApi}/roles/${roleId}/permissions`, { permissions });
  }
}
