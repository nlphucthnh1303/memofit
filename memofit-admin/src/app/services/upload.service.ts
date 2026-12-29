import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../environments/environment';

interface UploadApiResponse {
    success: boolean;
    data?: { url?: string };
    url?: string;
}

@Injectable({
    providedIn: 'root'
})
export class UploadService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/media/upload`;

    uploadImage(file: File): Observable<{ success: boolean; url: string }> {
        const formData = new FormData();
        formData.append('image', file);

        return this.http.post<UploadApiResponse>(this.apiUrl, formData)
            .pipe(
                map((res) => ({
                    success: Boolean(res?.success),
                    url: res?.data?.url || res?.url || ''
                })),
                catchError(this.handleError)
            );
    }

    private handleError(error: HttpErrorResponse) {
        console.error('Lỗi upload:', error.message);
        return throwError(() => new Error('Không thể tải ảnh lên server, vui lòng thử lại sau.'));
    }
}
