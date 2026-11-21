import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ExecutiveOverviewData } from '../models/analytics.model';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/analytics`;

  getExecutiveOverview(): Observable<ApiResponse<ExecutiveOverviewData>> {
    return this.http.get<ApiResponse<ExecutiveOverviewData>>(`${this.baseApi}/executive`);
  }
}
