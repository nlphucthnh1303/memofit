import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { Router, RouterLink } from '@angular/router';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { isPlatformBrowser } from '@angular/common';
import { isStaffRole } from '../../guards/role-routes';
import { AuthBrandComponent } from '../../shared/components/auth-brand/auth-brand.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { InputComponent } from '../../shared/ui/input/input.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { CheckboxComponent } from '../../shared/ui/checkbox/checkbox.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSpinnerModule, RouterLink, AuthBrandComponent, ButtonComponent, InputComponent, CheckboxComponent, FormFieldComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './login.html',
})
export class Login {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private spinner = inject(NgxSpinnerService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false]
  });

  emailError(): string {
    const control = this.loginForm.get('email');
    if (!control || !control.errors || (!control.dirty && !control.touched)) return '';
    return control.errors['required'] ? 'Email không được để trống' : 'Vui lòng nhập email hợp lệ';
  }

  passwordError(): string {
    const control = this.loginForm.get('password');
    if (!control || !control.errors || (!control.dirty && !control.touched)) return '';
    return control.errors['required'] ? 'Mật khẩu không được để trống' : 'Tối thiểu 6 ký tự';
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.spinner.show();
      const { email, password, rememberMe } = this.loginForm.value;

      this.authService.login({ email, password }).subscribe({
        next: (response) => {
          const userObj = response.data ? response.data.user : response.user;
          const role = userObj?.role;

          if (!isStaffRole(role, userObj?.role_id)) {
            this.spinner.hide();
            this.toastService.show('Tài khoản không có quyền truy cập trang quản trị.', 'error');
            this.cdr.markForCheck();
            return;
          }

          this.spinner.hide();
          this.toastService.show('Đăng nhập thành công', 'success');

          if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('user_login');
            sessionStorage.removeItem('user_login');

            const storage = rememberMe ? localStorage : sessionStorage;
            const token = response.data ? response.data.accessToken : response.token;

            localStorage.setItem('storage_type', rememberMe ? 'local' : 'session');
            storage.setItem('user_login', JSON.stringify(response.data || response));
            localStorage.setItem('access_token', token);

            const isVerified = userObj?.isOtpVerify !== false;
            storage.setItem('is_otp_verified', isVerified ? 'true' : 'false');

            if (isVerified) {
              this.router.navigate(['/dashboard']);
            } else {
              this.router.navigate(['/otp']);
            }
          }
        },
        error: (err) => {
          this.toastService.show(err.error?.message || err.error?.error?.message || 'Đăng nhập thất bại', 'error');
          this.spinner.hide();
          this.cdr.markForCheck();
        }
      });
    }
  }
}
