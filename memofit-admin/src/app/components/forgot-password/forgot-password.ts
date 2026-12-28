import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { Router, RouterLink } from '@angular/router';
import { AuthBrandComponent } from '../../shared/components/auth-brand/auth-brand.component';
import { MatIconModule } from '@angular/material/icon';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { InputComponent } from '../../shared/ui/input/input.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSpinnerModule, RouterLink, AuthBrandComponent, MatIconModule, ButtonComponent, InputComponent, FormFieldComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private spinner = inject(NgxSpinnerService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  forgotForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.forgotForm.valid) {
      this.spinner.show();
      const emailValue = this.forgotForm.value.email;
      this.authService.sendForgotAuthOTP({ email: emailValue }).subscribe({
        next: () => {
          this.toastService.show('Yêu cầu quên mật khẩu thành công! Mã OTP đã được gửi đến email của bạn.', 'success');
          this.spinner.hide();
          sessionStorage.setItem('email_verify_otp', JSON.stringify({
            email: emailValue,
            is_forgot: true
          }));
          this.router.navigate(['/otp']);
        },
        error: (err) => {
          const errorMsg = err.error?.error?.message || err.error?.message || 'Quá trình quên mật khẩu thất bại. Vui lòng thử lại';
          this.toastService.show(errorMsg, 'error');
          this.spinner.hide();
          this.cdr.markForCheck();
        }
      });
    }
  }
}
