import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { LearningPath, PathStage, ReadingPassage, PathTopic } from '../models/curriculum.model';

export type { LearningPath, PathStage, ReadingPassage, PathTopic };

@Injectable({
  providedIn: 'root'
})
export class CurriculumService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/curriculum`;

  getPaths(targetBand?: string): Observable<ApiResponse<LearningPath[]>> {
    const params: Record<string, string> = {};
    if (targetBand) params['targetBand'] = targetBand;
    return this.http.get<ApiResponse<LearningPath[]>>(`${this.baseApi}/paths`, { params });
  }

  getPath(id: number): Observable<ApiResponse<LearningPath>> {
    return this.http.get<ApiResponse<LearningPath>>(`${this.baseApi}/paths/${id}`);
  }

  createPath(data: Partial<LearningPath>): Observable<ApiResponse<LearningPath>> {
    return this.http.post<ApiResponse<LearningPath>>(`${this.baseApi}/paths`, data);
  }

  updatePath(id: number, data: Partial<LearningPath>): Observable<ApiResponse<LearningPath>> {
    return this.http.put<ApiResponse<LearningPath>>(`${this.baseApi}/paths/${id}`, data);
  }

  deletePath(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/paths/${id}`);
  }

  createTopic(data: { path_id: number; title: string; description?: string | null; order_index: number }): Observable<ApiResponse<PathTopic>> {
    return this.http.post<ApiResponse<PathTopic>>(`${this.baseApi}/topics`, data);
  }

  getStage(id: number): Observable<ApiResponse<PathStage>> {
    return this.http.get<ApiResponse<PathStage>>(`${this.baseApi}/stages/${id}`);
  }

  createStage(data: Partial<PathStage>): Observable<ApiResponse<PathStage>> {
    return this.http.post<ApiResponse<PathStage>>(`${this.baseApi}/stages`, data);
  }

  updateStage(id: number, data: Partial<PathStage>): Observable<ApiResponse<PathStage>> {
    return this.http.put<ApiResponse<PathStage>>(`${this.baseApi}/stages/${id}`, data);
  }

  deleteStage(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/stages/${id}`);
  }

  getReadingPassages(): Observable<ApiResponse<ReadingPassage[]>> {
    return this.http.get<ApiResponse<ReadingPassage[]>>(`${this.baseApi}/reading-passages`);
  }

  createReadingPassage(data: Partial<ReadingPassage>): Observable<ApiResponse<ReadingPassage>> {
    return this.http.post<ApiResponse<ReadingPassage>>(`${this.baseApi}/reading-passages`, data);
  }

  updateReadingPassage(id: number, data: Partial<ReadingPassage>): Observable<ApiResponse<ReadingPassage>> {
    return this.http.put<ApiResponse<ReadingPassage>>(`${this.baseApi}/reading-passages/${id}`, data);
  }
}
