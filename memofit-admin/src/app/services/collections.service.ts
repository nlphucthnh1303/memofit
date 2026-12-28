import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Collections } from '../models/collections.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class CollectionsService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/collections`;

  getCollections(search?: string, sort?: string, page?: number, limit?: number): Observable<ApiResponse<Collections[]>> {
    const params: Record<string, string> = {};
    if (search) params['search'] = search;
    if (sort) params['sort'] = sort;
    if (page) params['page'] = String(page);
    if (limit) params['limit'] = String(limit);
    return this.http.get<ApiResponse<Collections[]>>(this.baseApi, { params });
  }

  getCollection(id: number): Observable<ApiResponse<Collections>> {
    return this.http.get<ApiResponse<Collections>>(`${this.baseApi}/${id}`);
  }

  createCollection(data: Collections): Observable<ApiResponse<Collections>> {
    return this.http.post<ApiResponse<Collections>>(this.baseApi, data);
  }

  updateCollection(id: number, data: Partial<Collections>): Observable<ApiResponse<Collections>> {
    return this.http.put<ApiResponse<Collections>>(`${this.baseApi}/${id}`, data);
  }

  deleteCollection(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/${id}`);
  }
}
