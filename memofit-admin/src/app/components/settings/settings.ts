import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { AuthService } from '../../services/auth.service';
import { RbacService } from '../../services/rbac.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings',
  standalone: true,
  imports: [PageHeaderComponent, ButtonComponent],
  templateUrl: './settings.html'
})
export class Settings {
  private toastService = inject(ToastService);
  private router = inject(Router);
  private dialogService = inject(DialogService);
  private authService = inject(AuthService);
  private rbacService = inject(RbacService);
  private platformId = inject(PLATFORM_ID);

  resetpassword(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.router.navigate(['/change-password']);
  }

  private clearSessionAndRedirect(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_login');
      localStorage.removeItem('storage_type');
      localStorage.removeItem('is_otp_verified');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('user_login');
      sessionStorage.removeItem('storage_type');
      sessionStorage.removeItem('is_otp_verified');
    }
    this.rbacService.currentPermissions.set(null);
    this.toastService.show('Đã đăng xuất', 'success');
    this.router.navigate(['/login']);
  }

  logout(): void {
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Đăng xuất',
        message: 'Bạn sẽ cần đăng nhập lại để tiếp tục làm việc.',
        type: 'info',
        confirmText: 'Đăng xuất'
      }
    });

    dialogRef.afterClosed$.subscribe(result => {
      if (result) {
        this.authService
          .logout()
          .pipe(
            catchError(() => of(null)),
            finalize(() => this.clearSessionAndRedirect())
          )
          .subscribe();
      } else if (result === false) {
        this.toastService.show('Đã hủy thao tác.', 'info');
      }
    });
  }
}
