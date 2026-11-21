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
}
