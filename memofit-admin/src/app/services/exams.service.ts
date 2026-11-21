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

  getExams(search?: string, sort?: string): Observable<ApiResponse<Exams[]>> {
    const params: Record<string, string> = {};
    if (search) params['search'] = search;
    if (sort) params['sort'] = sort;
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
