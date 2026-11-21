import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Questions } from '../models/questions.model';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  meta?: unknown;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class QuestionsService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/questions`;

  getQuestions(params?: { is_approved?: boolean | string; page?: number; limit?: number; stage_id?: number }): Observable<ApiResponse> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.is_approved !== undefined) {
        httpParams = httpParams.set('is_approved', String(params.is_approved));
      }
      if (params.page !== undefined) {
        httpParams = httpParams.set('page', String(params.page));
      }
      if (params.limit !== undefined) {
        httpParams = httpParams.set('limit', String(params.limit));
      }
      if (params.stage_id !== undefined) {
        httpParams = httpParams.set('stage_id', String(params.stage_id));
      }
    }
    return this.http.get<ApiResponse>(this.baseApi, { params: httpParams });
  }

  getQuestion(id: number): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseApi}/${id}`);
  }

  createQuestion(data: Questions): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.baseApi, data);
  }

  updateQuestion(id: number, data: Partial<Questions>): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseApi}/${id}`, data);
  }

  deleteQuestion(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseApi}/${id}`);
  }

  generateAiQuestions(vocabularyList: unknown[], config: unknown): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseApi}/generate-ai`, {
      vocabulary_list: vocabularyList,
      config: config
    });
  }

  createMultipleQuestions(data: Questions[]): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseApi}/multiple`, data);
  }

  getQuizBySessionIdAndExamId(examId: number, sessionId: number): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseApi}/quizs/${examId}/${sessionId}`);
  }
}
