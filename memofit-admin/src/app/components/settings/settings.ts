import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings',
  standalone: true,
  imports: [PageHeaderComponent, MatIconModule],
  templateUrl: './settings.html'
})
export class Settings {
  private toastService = inject(ToastService);
  private router = inject(Router);
  private dialogService = inject(DialogService);
  private platformId = inject(PLATFORM_ID);

  resetpassword(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.router.navigate(['/change-password']);
  }

  logout(): void {
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Đăng Xuất',
        message: 'Bạn có chắc chắn muốn đăng xuất? Dữ liệu đăng nhập sẽ bị xóa !',
        type: 'info',
        confirmText: 'Đăng Xuất'
      }
    });

    dialogRef.afterClosed$.subscribe(result => {
      if (result) {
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
        this.toastService.show('Đăng Xuất Thành Công', 'success');
        this.router.navigate(['/login']);
      } else if (result === false) {
        this.toastService.show('Đã hủy thao tác.', 'info');
      }
    });
  }
}
