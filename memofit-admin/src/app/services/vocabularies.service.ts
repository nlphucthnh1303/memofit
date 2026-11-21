import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Vocabularies } from '../models/vocabularies.model';
import { ApiResponse } from '../models/api-response.model';
import { VocabularyImportRow } from '../models/vocabulary-import.model';

@Injectable({
  providedIn: 'root',
})
export class VocabulariesService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/vocabularies`;

  getVocabularies(): Observable<ApiResponse<Vocabularies[]>> {
    return this.http.get<ApiResponse<Vocabularies[]>>(this.baseApi);
  }

  getVocabulariesByCollectionId(collectionId: number): Observable<ApiResponse<Vocabularies[]>> {
    return this.http.get<ApiResponse<Vocabularies[]>>(`${this.baseApi}/collection/${collectionId}`);
  }

  getVocabulary(id: number): Observable<ApiResponse<Vocabularies>> {
    return this.http.get<ApiResponse<Vocabularies>>(`${this.baseApi}/${id}`);
  }

  createVocabulary(data: Vocabularies | Vocabularies[]): Observable<ApiResponse<Vocabularies | Vocabularies[]>> {
    return this.http.post<ApiResponse<Vocabularies | Vocabularies[]>>(this.baseApi, data);
  }

  updateVocabulary(id: number, data: Partial<Vocabularies>): Observable<ApiResponse<Vocabularies>> {
    return this.http.put<ApiResponse<Vocabularies>>(`${this.baseApi}/${id}`, data);
  }

  deleteVocabulary(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/${id}`);
  }

  getVocabulariesDetailByCollectionId(collectionId: number): Observable<ApiResponse<Vocabularies[]>> {
    return this.http.get<ApiResponse<Vocabularies[]>>(`${this.baseApi}/detail/collection/${collectionId}`);
  }

  getVocabularyDetail(vocabularyId: number): Observable<ApiResponse<Vocabularies>> {
    return this.http.get<ApiResponse<Vocabularies>>(`${this.baseApi}/detail/${vocabularyId}`);
  }

  downloadImportTemplate(): Observable<Blob> {
    return this.http.get(`${this.baseApi}/import/template`, {
      responseType: 'blob'
    });
  }

  previewImportTemplate(file: File): Observable<ApiResponse<VocabularyImportRow[]>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<VocabularyImportRow[]>>(`${this.baseApi}/import/preview`, formData);
  }

  confirmImportTemplate(collectionId: number, userId: number, vocabularies: VocabularyImportRow['data'][] | Partial<Vocabularies>[]): Observable<ApiResponse<{ count?: number; message?: string }>> {
    return this.http.post<ApiResponse<{ count?: number; message?: string }>>(`${this.baseApi}/import/confirm`, {
      collection_id: collectionId,
      user_id: userId,
      vocabularies: vocabularies
    });
  }

  getVocabulariesSearch(keyword = ' ', limit = 10): Observable<ApiResponse<Vocabularies[]>> {
    return this.http.get<ApiResponse<Vocabularies[]>>(`${this.baseApi}/search/${keyword}/${limit}`);
  }
}
