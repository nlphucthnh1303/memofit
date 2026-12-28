import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { AccountUpdatePayload, UsersService } from '../../../services/users.service';
import { ReferenceDataService } from '../../../services/reference-data.service';
import { UserProfileDetail } from '../../../models/user-profile.model';
import { BusinessReference } from '../../../models/business-reference.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { DialogService } from '../../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../../shared/ui/dialog/confirm-dialog.component';
import { UI_KIT } from '../../../shared/ui';

interface AccountEditForm {
  username: string;
  email: string;
  phone_number: string;
  role: string;
  status: string;
}

@Component({
  selector: 'app-user-profile-360',
  standalone: true,
  imports: [FormsModule, RouterLink, MatIconModule, ErrorStateComponent, FormFieldComponent, LabelPipe, ...UI_KIT],
  templateUrl: './user-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserProfile360Component implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly userId = signal(0);
  readonly user = signal<UserProfileDetail | null>(null);
  readonly reference = signal<BusinessReference | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isEditOpen = signal(false);
  readonly isSaving = signal(false);
  readonly editForm = signal<AccountEditForm>({ username: '', email: '', phone_number: '', role: '', status: '' });

  readonly goals = computed(() => this.user()?.user_study_goals?.[0] ?? null);
  readonly subscriptions = computed(() => this.user()?.user_subscriptions ?? []);
  readonly activeSubscription = computed(() => this.subscriptions().find((item) => item.status === 'ACTIVE') ?? null);
  readonly sessions = computed(() => this.user()?.quiz_sessions ?? []);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) return;
    this.userId.set(Number(idParam));
    if (!isPlatformBrowser(this.platformId)) return;
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => this.reference.set(data),
      error: () => this.reference.set(null)
    });
    this.loadUser();
  }

  loadUser(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.usersService.getUser(this.userId()).subscribe({
      next: (res) => {
        this.user.set(res.data);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải hồ sơ học viên'));
        this.isLoading.set(false);
      }
    });
  }

  openEdit(): void {
    const current = this.user();
    if (!current) return;
    this.editForm.set({
      username: current.username,
      email: current.email,
      phone_number: current.phone_number ?? '',
      role: current.role,
      status: current.status
    });
    this.isEditOpen.set(true);
  }

  patchEdit(patch: Partial<AccountEditForm>): void {
    this.editForm.update((current) => ({ ...current, ...patch }));
  }

  submitEdit(): void {
    const value = this.editForm();
    const payload: AccountUpdatePayload = {
      username: value.username.trim(),
      email: value.email.trim(),
      phone_number: value.phone_number.trim() || null,
      role: value.role,
      status: value.status
    };
    this.isSaving.set(true);
    this.usersService.updateAccount(this.userId(), payload).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isEditOpen.set(false);
        this.toast.show('Đã lưu thông tin tài khoản', 'success');
        this.loadUser();
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.toast.show(this.readError(err, 'Không lưu được thông tin tài khoản'), 'error');
      }
    });
  }

  toggleLock(): void {
    const current = this.user();
    if (!current) return;
    const isLocked = current.status === 'BANNED';
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản',
        message: isLocked
          ? `${current.username} sẽ đăng nhập lại được.`
          : `${current.username} sẽ không đăng nhập được cho đến khi mở khóa.`,
        type: isLocked ? 'info' : 'error',
        confirmText: isLocked ? 'Mở khóa' : 'Khóa'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      this.usersService.updateAccount(this.userId(), { status: isLocked ? 'ACTIVE' : 'BANNED' }).subscribe({
        next: () => {
          this.toast.show(isLocked ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản', 'success');
          this.loadUser();
        },
        error: (err: HttpErrorResponse) => this.toast.show(this.readError(err, 'Không cập nhật được trạng thái'), 'error')
      });
    });
  }

  sendPasswordReset(): void {
    this.usersService.sendPasswordReset(this.userId()).subscribe({
      next: (res) => this.toast.show(res.message || 'Đã gửi email đặt lại mật khẩu', 'success'),
      error: (err: HttpErrorResponse) => this.toast.show(this.readError(err, 'Không gửi được email đặt lại mật khẩu'), 'error')
    });
  }

  deleteAccount(): void {
    const current = this.user();
    if (!current) return;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xóa tài khoản',
        message: `Tài khoản ${current.username} sẽ bị xóa khỏi danh sách học viên.`,
        type: 'error',
        confirmText: 'Xóa tài khoản'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      this.usersService.deleteUser(this.userId()).subscribe({
        next: () => {
          this.toast.show('Đã xóa tài khoản', 'success');
          this.router.navigate(['/dashboard/crm/users']);
        },
        error: (err: HttpErrorResponse) => this.toast.show(this.readError(err, 'Không xóa được tài khoản'), 'error')
      });
    });
  }

  formatDate(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleDateString('vi-VN') : '—';
  }

  formatDateTime(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
  }

  formatMinutes(seconds?: number | null): string {
    return `${Math.round((seconds || 0) / 60)} phút`;
  }

  sessionDuration(start: string | Date, end?: string | Date | null): string {
    if (!end) return 'Chưa kết thúc';
    const minutes = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
    return `${minutes} phút`;
  }

  formatPrice(amount?: number | null): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
