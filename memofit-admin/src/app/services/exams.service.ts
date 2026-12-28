import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Exams } from '../models/exams.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class ExamsService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/exams`;

  getExams(
    search?: string,
    sort?: string,
    page?: number,
    limit?: number,
    filters?: { status?: string; access_tier?: string }
  ): Observable<ApiResponse<Exams[]>> {
    const params: Record<string, string> = {};
    if (search) params['search'] = search;
    if (sort) params['sort'] = sort;
    if (page) params['page'] = String(page);
    if (limit) params['limit'] = String(limit);
    if (filters?.status) params['status'] = filters.status;
    if (filters?.access_tier) params['access_tier'] = filters.access_tier;
    return this.http.get<ApiResponse<Exams[]>>(this.baseApi, { params });
  }

  getExam(id: number): Observable<ApiResponse<Exams>> {
    return this.http.get<ApiResponse<Exams>>(`${this.baseApi}/${id}`);
  }

  createExam(data: Exams): Observable<ApiResponse<Exams>> {
    return this.http.post<ApiResponse<Exams>>(this.baseApi, data);
  }

  updateExam(id: number, data: Partial<Exams>): Observable<ApiResponse<Exams>> {
    return this.http.put<ApiResponse<Exams>>(`${this.baseApi}/${id}`, data);
  }

  deleteExam(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/${id}`);
  }
}
