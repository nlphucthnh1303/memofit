import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface VideoSubtitle {
  id?: number;
  video_id?: number;
  start_time: number;
  end_time: number;
  text_en: string;
  text_vi?: string;
}

export interface InteractiveVideo {
  id: number;
  title: string;
  video_url: string;
  duration_s?: number;
  level?: string;
  category?: string;
  created_at?: string;
  subtitles?: VideoSubtitle[];
  _count?: { subtitles: number };
}

@Injectable({
  providedIn: 'root'
})
export class VideoService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/media/videos`;

  getVideos(params?: HttpParams | Record<string, string | number | boolean>): Observable<ApiResponse<InteractiveVideo[]>> {
    return this.http.get<ApiResponse<InteractiveVideo[]>>(this.baseApi, { params });
  }

  getVideo(id: number): Observable<ApiResponse<InteractiveVideo>> {
    return this.http.get<ApiResponse<InteractiveVideo>>(`${this.baseApi}/${id}`);
  }

  createVideo(data: Partial<InteractiveVideo>): Observable<ApiResponse<InteractiveVideo>> {
    return this.http.post<ApiResponse<InteractiveVideo>>(this.baseApi, data);
  }

  updateVideo(id: number, data: Partial<InteractiveVideo>): Observable<ApiResponse<InteractiveVideo>> {
    return this.http.put<ApiResponse<InteractiveVideo>>(`${this.baseApi}/${id}`, data);
  }

  deleteVideo(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/${id}`);
  }

  saveSubtitles(id: number, subtitles: VideoSubtitle[]): Observable<ApiResponse<{ message?: string }>> {
    return this.http.post<ApiResponse<{ message?: string }>>(`${this.baseApi}/${id}/subtitles`, { subtitles });
  }
}
