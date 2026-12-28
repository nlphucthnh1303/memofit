import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { AuthService } from '../../services/auth.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { isPlatformBrowser } from '@angular/common';
import { getStoredUserRole, isStaffRole } from '../../guards/role-routes';
import { AuthBrandComponent } from '../../shared/components/auth-brand/auth-brand.component';
import { MatIconModule } from '@angular/material/icon';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { InputComponent } from '../../shared/ui/input/input.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';

interface StoredResetSession {
  email?: string;
  otp?: string;
  is_forgot?: boolean;
  is_otp_verified?: boolean;
}

interface ApiValidationErrorDetail {
  path?: string;
  message?: string;
}

interface ApiErrorPayload {
  code?: string;
  message?: string;
  details?: ApiValidationErrorDetail[];
}

interface ApiHttpErrorResponse {
  error?: {
    error?: ApiErrorPayload;
    message?: string;
    details?: ApiValidationErrorDetail[];
  };
  message?: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSpinnerModule, RouterLink, AuthBrandComponent, MatIconModule, ButtonComponent, InputComponent, FormFieldComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './change-password.html',
})
export class ChangePassword implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private spinner = inject(NgxSpinnerService);
  private authService = inject(AuthService);
  private platformId = inject<object>(PLATFORM_ID);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  public isLoggedInMode = false;
  public emailReset = '';
  public otpReset = '';

  changePasswordForm: FormGroup = this.fb.group({
    currentPassword: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const sessionData = sessionStorage.getItem('email_verify_otp');
      let parsed: StoredResetSession | null = null;

      if (sessionData) {
        try {
          parsed = JSON.parse(sessionData) as StoredResetSession;
        } catch {
          parsed = null;
        }
      }

      const hasValidResetSession = Boolean(parsed && parsed.email && parsed.otp && parsed.is_forgot && parsed.is_otp_verified);

      if (hasValidResetSession) {
        this.isLoggedInMode = false;
        this.emailReset = parsed!.email!;
        this.otpReset = parsed!.otp!;
        this.changePasswordForm = this.fb.group({
          password: ['', [Validators.required, Validators.minLength(6)]],
          confirmPassword: ['', Validators.required],
        });
        this.cdr.markForCheck();
        return;
      }

      const storageType = localStorage.getItem('storage_type');
      const storage = storageType === 'session' ? sessionStorage : localStorage;
      const token = storage.getItem('access_token') || localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
      const userLoginStr = storage.getItem('user_login') || localStorage.getItem('user_login') || sessionStorage.getItem('user_login');
      const role = getStoredUserRole();

      if (token && userLoginStr && isStaffRole(role)) {
        this.isLoggedInMode = true;
        this.changePasswordForm = this.fb.group({
          currentPassword: ['', Validators.required],
          password: ['', [Validators.required, Validators.minLength(6)]],
          confirmPassword: ['', Validators.required],
        });
        this.cdr.markForCheck();
        return;
      }

      this.toastService.show('Truy cập không hợp lệ', 'error');
      this.router.navigate(['/login']);
    }
  }

  onSubmit(): void {
    if (this.isLoggedInMode) {
      if (this.changePasswordForm.value.password !== this.changePasswordForm.value.confirmPassword) {
        this.changePasswordForm.get('confirmPassword')?.setErrors({ mismatch: true });
        this.toastService.show('Mật khẩu xác nhận không khớp', 'error');
        this.cdr.markForCheck();
        return;
      }

      if (this.changePasswordForm.invalid) {
        this.changePasswordForm.markAllAsTouched();
        return;
      }

      this.spinner.show();
      this.authService.changePassword({
        currentPassword: this.changePasswordForm.value.currentPassword,
        newPassword: this.changePasswordForm.value.password,
      }).subscribe({
        next: (res) => {
          this.toastService.show(res?.message || 'Đổi mật khẩu thành công', 'success');
          this.spinner.hide();
          this.changePasswordForm.reset();
          this.router.navigate(['/dashboard/account']);
        },
        error: (err: ApiHttpErrorResponse) => {
          this.spinner.hide();
          let errorMsg = 'Đã xảy ra lỗi khi đổi mật khẩu';
          const apiError = err?.error?.error || err?.error;
          if (apiError?.details && Array.isArray(apiError.details) && apiError.details.length > 0) {
            errorMsg = apiError.details.map((d: ApiValidationErrorDetail) => d?.message).filter(Boolean).join(', ') || apiError.message || errorMsg;
          } else if (apiError?.message) {
            errorMsg = apiError.message;
          } else if (typeof err?.error === 'string') {
            errorMsg = err.error;
          } else if (err?.message) {
            errorMsg = err.message;
          }
          this.toastService.show(errorMsg, 'error');
          this.cdr.markForCheck();
        },
      });
      return;
    }

    if (this.changePasswordForm.valid) {
      if (this.changePasswordForm.value.password !== this.changePasswordForm.value.confirmPassword) {
        this.changePasswordForm.get('confirmPassword')?.setErrors({ mismatch: true });
        this.toastService.show('Mật khẩu xác nhận không khớp', 'error');
        this.cdr.markForCheck();
        return;
      }

      if (!this.emailReset || !this.otpReset) {
        this.toastService.show('Không tìm thấy thông tin xác thực OTP. Vui lòng thực hiện lại', 'error');
        this.router.navigate(['/login']);
        return;
      }

      this.spinner.show();
      this.authService.resetPassword({
        email: this.emailReset,
        otp: this.otpReset,
        password: this.changePasswordForm.value.password,
      }).subscribe({
        next: (res) => {
          this.toastService.show(res?.message || 'Mật khẩu đã được đặt lại thành công', 'success');
          this.spinner.hide();
          this.changePasswordForm.reset();
          if (isPlatformBrowser(this.platformId)) {
            sessionStorage.removeItem('email_verify_otp');
            this.router.navigate(['/login']);
          }
        },
        error: (err: ApiHttpErrorResponse) => {
          this.spinner.hide();
          let errorMsg = 'Đã xảy ra lỗi khi đặt lại mật khẩu';
          const apiError = err?.error?.error || err?.error;
          if (apiError?.details && Array.isArray(apiError.details) && apiError.details.length > 0) {
            errorMsg = apiError.details.map((d: ApiValidationErrorDetail) => d?.message).filter(Boolean).join(', ') || apiError.message || errorMsg;
          } else if (apiError?.message) {
            errorMsg = apiError.message;
          } else if (typeof err?.error === 'string') {
            errorMsg = err.error;
          } else if (err?.message) {
            errorMsg = err.message;
          }
          this.toastService.show(errorMsg, 'error');
          this.cdr.markForCheck();
        },
      });
    }
  }
}
