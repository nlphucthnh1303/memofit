import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ExecutiveOverviewData, ExecutiveSeriesPoint } from '../models/analytics.model';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/analytics`;

  getExecutiveOverview(): Observable<ApiResponse<ExecutiveOverviewData>> {
    return this.http.get<ApiResponse<ExecutiveOverviewData>>(`${this.baseApi}/executive`);
  }

  getExecutiveSeries(days: number): Observable<ApiResponse<ExecutiveSeriesPoint[]>> {
    const params = new HttpParams().set('days', days);
    return this.http.get<ApiResponse<ExecutiveSeriesPoint[]>>(`${this.baseApi}/executive-series`, { params });
  }
}
