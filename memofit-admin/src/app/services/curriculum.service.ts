import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ReadingPassage } from '../models/curriculum.model';

export type { ReadingPassage };

export interface ReadingPassageQuery {
  includeUnapproved?: string;
  is_approved?: string;
  is_ai_generated?: string;
  level?: string;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CurriculumService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/curriculum`;

  getReadingPassages(query: ReadingPassageQuery = {}): Observable<ApiResponse<ReadingPassage[]>> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<ApiResponse<ReadingPassage[]>>(`${this.baseApi}/reading-passages`, { params });
  }

  createReadingPassage(data: Partial<ReadingPassage>): Observable<ApiResponse<ReadingPassage>> {
    return this.http.post<ApiResponse<ReadingPassage>>(`${this.baseApi}/reading-passages`, data);
  }

  updateReadingPassage(id: number, data: Partial<ReadingPassage>): Observable<ApiResponse<ReadingPassage>> {
    return this.http.put<ApiResponse<ReadingPassage>>(`${this.baseApi}/reading-passages/${id}`, data);
  }

  deleteReadingPassage(id: number): Observable<ApiResponse<{ deleted: boolean }>> {
    return this.http.delete<ApiResponse<{ deleted: boolean }>>(`${this.baseApi}/reading-passages/${id}`);
  }
}
