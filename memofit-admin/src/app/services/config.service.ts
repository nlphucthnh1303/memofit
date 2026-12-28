import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface SystemConfig {
  id: number;
  config_key: string;
  config_value: string;
  data_type: string;
  description?: string;
  is_public: boolean;
}

export interface IntegrationConfig {
  id: number;
  service_code: string;
  service_name: string;
  config_key: string;
  config_value: string;
  has_value: boolean;
  is_secret: boolean;
  is_enabled: boolean;
  description?: string | null;
  updated_at?: string;
}

export interface IntegrationUpsertPayload {
  service_code: string;
  service_name: string;
  config_key: string;
  config_value?: string;
  is_secret?: boolean;
  is_enabled?: boolean;
  clear_secret?: boolean;
  description?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/system-configurations`;

  getConfigs(): Observable<ApiResponse<SystemConfig[]>> {
    return this.http.get<ApiResponse<SystemConfig[]>>(this.baseApi);
  }

  getConfigByKey(key: string): Observable<ApiResponse<SystemConfig>> {
    return this.http.get<ApiResponse<SystemConfig>>(`${this.baseApi}/${key}`);
  }

  updateConfig(key: string, data: Partial<SystemConfig>): Observable<ApiResponse<SystemConfig>> {
    return this.http.put<ApiResponse<SystemConfig>>(`${this.baseApi}/${key}`, data);
  }

  deleteConfig(key: string): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/${key}`);
  }

  getIntegrations(): Observable<ApiResponse<IntegrationConfig[]>> {
    return this.http.get<ApiResponse<IntegrationConfig[]>>(`${this.baseApi}/integrations`);
  }

  createIntegration(payload: IntegrationUpsertPayload): Observable<ApiResponse<IntegrationConfig>> {
    return this.http.post<ApiResponse<IntegrationConfig>>(`${this.baseApi}/integrations`, payload);
  }

  updateIntegration(key: string, payload: Partial<IntegrationUpsertPayload>): Observable<ApiResponse<IntegrationConfig>> {
    return this.http.put<ApiResponse<IntegrationConfig>>(`${this.baseApi}/integrations/${key}`, payload);
  }

  deleteIntegration(key: string): Observable<ApiResponse<{ deleted: boolean }>> {
    return this.http.delete<ApiResponse<{ deleted: boolean }>>(`${this.baseApi}/integrations/${key}`);
  }
}
