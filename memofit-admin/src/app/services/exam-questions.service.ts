import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ExamQuestions } from '../models/exam-questions.model';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  meta?: unknown;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ExamQuestionsService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/exam-questions`;

  getExamQuestions(examId?: number): Observable<ApiResponse> {
    let params = new HttpParams();
    if (examId !== undefined && examId !== null) {
      params = params.set('exam_id', String(examId));
    }
    return this.http.get<ApiResponse>(this.baseApi, { params });
  }

  getExamQuestion(id: number): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseApi}/${id}`);
  }

  createExamQuestion(data: ExamQuestions | { exam_id: number; question_id: number; order_index?: number }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.baseApi, data);
  }

  createExamQuestions(data: ExamQuestions[]): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseApi}/multiple`, data);
  }

  updateExamQuestion(id: number, data: Partial<ExamQuestions> | { order_index?: number; exam_id?: number; question_id?: number }): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseApi}/${id}`, data);
  }

  deleteExamQuestion(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseApi}/${id}`);
  }
}
