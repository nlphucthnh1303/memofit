import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { ToastService } from '../shared/ui/toast/toast.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private toast = inject(ToastService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    let token: string | null = null;
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('access_token');
    }

    const request = token
      ? req.clone({ headers: req.headers.set('Authorization', 'Bearer ' + token) })
      : req;

    return next.handle(request).pipe(
      catchError((error: unknown) => {
        if (
          isPlatformBrowser(this.platformId) &&
          error instanceof HttpErrorResponse &&
          error.status === 401 &&
          !req.url.includes('/auth/login') &&
          !req.url.includes('/auth/forgot-password') &&
          !req.url.includes('/auth/verify-otp')
        ) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('user_login');
          localStorage.removeItem('storage_type');
          localStorage.removeItem('is_otp_verified');
          sessionStorage.removeItem('user_login');
          sessionStorage.removeItem('is_otp_verified');
          if (!this.router.url.startsWith('/login')) {
            this.toast.show('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại', 'error');
            this.router.navigate(['/login']);
          }
        }
        return throwError(() => error);
      })
    );
  }
}
