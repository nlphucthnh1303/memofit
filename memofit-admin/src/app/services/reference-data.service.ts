import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ReferenceDataService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<unknown>>();

  load<T>(name: string): Observable<T> {
    const cached = this.cache.get(name);
    if (cached) return cached as Observable<T>;
    const request = this.http.get<ApiResponse<T>>(`${environment.apiUrl}/reference-data/${name}`).pipe(
      map((res) => res.data as T),
      shareReplay(1)
    );
    this.cache.set(name, request);
    return request;
  }
}
