import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, OnDestroy, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { AuthBrandComponent } from '../../shared/components/auth-brand/auth-brand.component';

interface StoredOtpSession {
  email?: string;
  is_forgot?: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-authencation-otp',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSpinnerModule, AuthBrandComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './authencation-otp.html',
})
export class AuthencationOtp implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private spinner = inject(NgxSpinnerService);
  private platformId = inject<object>(PLATFORM_ID);

  public emailSend = '';
  public is_forgot = false;

  countdown = signal<number>(180);
  canReset = signal<boolean>(false);
  private timerSubscription?: Subscription;

  otpForm: FormGroup = this.fb.group({
    otp1: ['', [Validators.required, Validators.maxLength(1)]],
    otp2: ['', [Validators.required, Validators.maxLength(1)]],
    otp3: ['', [Validators.required, Validators.maxLength(1)]],
    otp4: ['', [Validators.required, Validators.maxLength(1)]],
    otp5: ['', [Validators.required, Validators.maxLength(1)]],
    otp6: ['', [Validators.required, Validators.maxLength(1)]],
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const emailVerifyOtp = sessionStorage.getItem('email_verify_otp');
      let parsedData: StoredOtpSession | null = null;
      if (emailVerifyOtp) {
        try {
          parsedData = JSON.parse(emailVerifyOtp) as StoredOtpSession;
        } catch {
          parsedData = null;
        }
      }
      this.emailSend = parsedData?.email || '';
      this.is_forgot = parsedData?.is_forgot || false;

      if (!this.emailSend) {
        this.toastService.show('Email không tồn tại!', 'error');
        this.router.navigate(['/login']);
        return;
      }

      this.startCountdown();
      this.cdr.markForCheck();
    }
  }

  startCountdown(): void {
    this.countdown.set(180);
    this.canReset.set(false);

    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
    this.timerSubscription = interval(1000)
      .pipe(takeWhile(() => this.countdown() > 0))
      .subscribe(() => {
        this.countdown.update((prev) => prev - 1);
        if (this.countdown() === 0) {
          this.canReset.set(true);
        }
        this.cdr.markForCheck();
      });
  }

  onSubmit(): void {
    if (this.otpForm.valid) {
      const formVal = this.otpForm.value;
      const otp = `${formVal.otp1}${formVal.otp2}${formVal.otp3}${formVal.otp4}${formVal.otp5}${formVal.otp6}`;
      if (!this.emailSend) {
        this.toastService.show('Email không tồn tại!', 'error');
        return;
      }
      this.spinner.show();
      const otpType = this.is_forgot ? 'RESET_PASSWORD' : 'REGISTER';
      this.authService.verifyOtp({ email: this.emailSend, otp, type: otpType }).subscribe({
        next: (res) => {
          this.spinner.hide();
          this.toastService.show(res?.message || 'Xác thực mã OTP thành công!', 'success');
          if (isPlatformBrowser(this.platformId)) {
            if (this.is_forgot) {
              const updatedState = {
                email: this.emailSend,
                otp,
                is_forgot: true,
                is_otp_verified: true,
              };
              sessionStorage.setItem('email_verify_otp', JSON.stringify(updatedState));
              this.router.navigate(['/change-password']);
            } else {
              sessionStorage.removeItem('email_verify_otp');
              this.router.navigate(['/login']);
            }
          }
        },
        error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
          this.spinner.hide();
          const errorMsg = err.error?.error?.message || err.error?.message || 'Mã xác thực không hợp lệ!';
          this.toastService.show(errorMsg, 'error');
          this.cdr.markForCheck();
        },
      });
    }
  }

  onResendOtp(): void {
    if (!this.canReset()) return;

    this.spinner.show();
    const req$ = this.is_forgot
      ? this.authService.sendForgotAuthOTP({ email: this.emailSend })
      : this.authService.sendRegisterAuthOTP({ email: this.emailSend });

    req$.subscribe({
      next: (res) => {
        this.toastService.show(res?.message || 'Mã OTP mới đã được gửi lại thành công vào hòm thư!', 'success');
        this.startCountdown();
        this.spinner.hide();
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        const errorMsg = err.error?.error?.message || err.error?.message || 'Không thể gửi lại mã OTP lúc này. Vui lòng thử lại sau!';
        this.toastService.show(errorMsg, 'error');
        this.spinner.hide();
        this.cdr.markForCheck();
      },
    });
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds)) return '03:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const strMinutes = minutes < 10 ? '0' + minutes : String(minutes);
    const strSeconds = remainingSeconds < 10 ? '0' + remainingSeconds : String(remainingSeconds);
    return `${strMinutes}:${strSeconds}`;
  }

  ngOnDestroy(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }
}
