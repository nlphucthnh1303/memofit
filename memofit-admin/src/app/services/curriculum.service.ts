import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ReadingPassage } from '../models/curriculum.model';

export type { ReadingPassage };

@Injectable({
  providedIn: 'root'
})
export class CurriculumService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/curriculum`;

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
