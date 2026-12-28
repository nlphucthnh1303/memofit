import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { AccountCreatePayload, UsersService } from '../../../services/users.service';
import { BillingService, PlanModel } from '../../../services/billing.service';
import { ReferenceDataService } from '../../../services/reference-data.service';
import { UserProfileItem } from '../../../models/user-profile.model';
import { BusinessReference } from '../../../models/business-reference.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { DialogService } from '../../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../../shared/ui/dialog/confirm-dialog.component';
import { UI_KIT } from '../../../shared/ui';

type SortKey = 'username' | 'email' | 'streak' | 'joined' | 'lastLogin';

interface AccountForm {
  username: string;
  email: string;
  password: string;
  role: string;
  status: string;
  phone_number: string;
}

const emptyForm = (): AccountForm => ({ username: '', email: '', password: '', role: '', status: '', phone_number: '' });

@Component({
  selector: 'app-crm-users',
  standalone: true,
  imports: [FormsModule, RouterLink, MatIconModule, ErrorStateComponent, PageHeaderComponent, FormFieldComponent, LabelPipe, ...UI_KIT],
  templateUrl: './users.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UsersCrmComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly billingService = inject(BillingService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly users = signal<UserProfileItem[]>([]);
  readonly plans = signal<PlanModel[]>([]);
  readonly reference = signal<BusinessReference | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(100);

  readonly searchKeyword = signal('');
  readonly roleFilter = signal('');
  readonly planFilter = signal('');
  readonly statusFilter = signal('');
  readonly joinedFilter = signal(0);
  readonly sortKey = signal<SortKey>('joined');
  readonly sortAscending = signal(false);
  readonly selectedIds = signal<number[]>([]);

  readonly isCreateOpen = signal(false);
  readonly isSaving = signal(false);
  readonly form = signal<AccountForm>(emptyForm());

  readonly planOptions = computed(() => {
    const names = new Map<string, string>();
    for (const plan of this.plans()) {
      names.set(plan.plan_code, plan.name);
    }
    for (const user of this.users()) {
      const plan = user.user_subscriptions?.[0]?.plan;
      if (plan) names.set(plan.plan_code, plan.name);
    }
    return Array.from(names, ([code, name]) => ({ code, name }));
  });

  readonly activeFilterCount = computed(
    () =>
      [this.roleFilter(), this.planFilter(), this.statusFilter()].filter(Boolean).length + (this.joinedFilter() > 0 ? 1 : 0)
  );

  readonly visibleUsers = computed(() => {
    const keyword = this.searchKeyword().trim().toLowerCase();
    const role = this.roleFilter();
    const plan = this.planFilter();
    const status = this.statusFilter();
    const joinedDays = this.joinedFilter();
    const joinedAfter = joinedDays > 0 ? Date.now() - joinedDays * 86400000 : 0;

    const filtered = this.users().filter((user) => {
      if (keyword && !`${user.username} ${user.email}`.toLowerCase().includes(keyword)) return false;
      if (role && user.role !== role) return false;
      if (status && user.status !== status) return false;
      const planCode = user.user_subscriptions?.[0]?.plan?.plan_code ?? '';
      if (plan === 'NONE' && planCode) return false;
      if (plan && plan !== 'NONE' && planCode !== plan) return false;
      if (joinedAfter && (!user.created_at || new Date(user.created_at).getTime() < joinedAfter)) return false;
      return true;
    });

    const direction = this.sortAscending() ? 1 : -1;
    const key = this.sortKey();
    return [...filtered].sort((a, b) => direction * this.compare(a, b, key));
  });

  readonly allVisibleSelected = computed(() => {
    const visible = this.visibleUsers();
    return visible.length > 0 && visible.every((user) => this.selectedIds().includes(user.id));
  });

  readonly someVisibleSelected = computed(
    () => !this.allVisibleSelected() && this.visibleUsers().some((user) => this.selectedIds().includes(user.id))
  );

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => this.reference.set(data),
      error: () => this.reference.set(null)
    });
    this.billingService.getPlans().subscribe({
      next: (res) => this.plans.set(res.data || []),
      error: () => this.plans.set([])
    });
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.usersService.getUsersPage({
      page: this.page(),
      limit: this.pageSize(),
      type: this.roleFilter() ? undefined : 'LEARNER',
      role: this.roleFilter() || undefined,
      plan_code: this.planFilter() || undefined,
      joined_days: this.joinedFilter() || undefined,
      status: this.statusFilter() || undefined,
      search: this.searchKeyword().trim() || undefined
    }).subscribe({
      next: (res) => {
        const rows = res.data || [];
        this.users.set(rows);
        this.total.set(res.meta?.total ?? rows.length);
        this.selectedIds.set([]);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải danh sách học viên'));
        this.isLoading.set(false);
      }
    });
  }

  onServerFilterChange(): void {
    this.page.set(1);
    this.loadUsers();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    this.page.set(page);
    this.loadUsers();
  }

  changePageSize(size: unknown): void {
    this.pageSize.set(Number(size));
    this.page.set(1);
    this.loadUsers();
  }

  clearFilters(): void {
    this.roleFilter.set('');
    this.planFilter.set('');
    this.statusFilter.set('');
    this.joinedFilter.set(0);
    this.searchKeyword.set('');
    this.onServerFilterChange();
  }

  toggleRowLock(user: UserProfileItem): void {
    const nextStatus = user.status === 'BANNED' ? 'ACTIVE' : 'BANNED';
    const isBan = nextStatus === 'BANNED';
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: isBan ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
        message: isBan
          ? `Tài khoản ${user.username} sẽ bị khóa và không thể đăng nhập.`
          : `Tài khoản ${user.username} sẽ được mở khóa.`,
        type: isBan ? 'error' : 'info',
        confirmText: isBan ? 'Khóa' : 'Mở khóa'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      this.usersService.updateAccount(user.id, { status: nextStatus }).subscribe({
        next: () => {
          this.toast.show(isBan ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', 'success');
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.toast.show(this.readError(err, 'Không cập nhật được trạng thái tài khoản'), 'error');
        }
      });
    });
  }

  deleteRowUser(user: UserProfileItem): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xóa người dùng',
        message: `Tài khoản ${user.username} sẽ bị xóa khỏi danh sách và không thể đăng nhập.`,
        type: 'error',
        confirmText: 'Xóa'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      this.usersService.deleteUser(user.id).subscribe({
        next: () => {
          this.toast.show('Đã xóa người dùng', 'success');
          this.selectedIds.update((ids) => ids.filter((id) => id !== user.id));
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.toast.show(this.readError(err, 'Không xóa được người dùng'), 'error');
        }
      });
    });
  }

  sortBy(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortAscending.update((value) => !value);
    } else {
      this.sortKey.set(key);
      this.sortAscending.set(key === 'username' || key === 'email');
    }
  }

  sortIcon(key: SortKey): string {
    if (this.sortKey() !== key) return 'unfold_more';
    return this.sortAscending() ? 'arrow_upward' : 'arrow_downward';
  }

  ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) return 'none';
    return this.sortAscending() ? 'ascending' : 'descending';
  }

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  toggleRow(id: number, checked: boolean): void {
    this.selectedIds.update((ids) => (checked ? [...ids, id] : ids.filter((item) => item !== id)));
  }

  toggleAll(checked: boolean): void {
    const visibleIds = this.visibleUsers().map((user) => user.id);
    this.selectedIds.update((ids) => {
      const others = ids.filter((id) => !visibleIds.includes(id));
      return checked ? [...others, ...visibleIds] : others;
    });
  }

  updateStatusForSelection(status: string): void {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    const isBan = status === 'BANNED';
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: isBan ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
        message: isBan
          ? `${ids.length} tài khoản đã chọn sẽ không đăng nhập được cho đến khi mở khóa.`
          : `${ids.length} tài khoản đã chọn sẽ đăng nhập lại được.`,
        type: isBan ? 'error' : 'info',
        confirmText: isBan ? 'Khóa' : 'Mở khóa'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      forkJoin(ids.map((id) => this.usersService.updateAccount(id, { status }))).subscribe({
        next: () => {
          this.toast.show(`Đã cập nhật ${ids.length} tài khoản`, 'success');
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.toast.show(this.readError(err, 'Không cập nhật được trạng thái tài khoản'), 'error');
          this.loadUsers();
        }
      });
    });
  }

  exportSelection(): void {
    const rows = this.users().filter((user) => this.selectedIds().includes(user.id));
    if (rows.length === 0) return;
    const header = ['id', 'username', 'email', 'role', 'status', 'plan', 'current_streak', 'created_at'];
    const lines = rows.map((user) =>
      [
        user.id,
        user.username,
        user.email,
        user.role,
        user.status,
        user.user_subscriptions?.[0]?.plan?.plan_code ?? '',
        user.current_streak ?? 0,
        user.created_at ? new Date(user.created_at).toISOString() : ''
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([String.fromCharCode(0xfeff), [header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'memofit-hoc-vien.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  openCreate(): void {
    this.form.set(emptyForm());
    this.isCreateOpen.set(true);
  }

  patchForm(patch: Partial<AccountForm>): void {
    this.form.update((current) => ({ ...current, ...patch }));
  }

  submitCreate(): void {
    const value = this.form();
    if (!value.username.trim() || !value.email.trim() || !value.password) {
      this.toast.show('Nhập tên đăng nhập, email và mật khẩu', 'error');
      return;
    }
    const payload: AccountCreatePayload = {
      username: value.username.trim(),
      email: value.email.trim(),
      password: value.password,
      ...(value.role && { role: value.role }),
      ...(value.status && { status: value.status }),
      ...(value.phone_number.trim() && { phone_number: value.phone_number.trim() })
    };
    this.isSaving.set(true);
    this.usersService.createAccount(payload).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isCreateOpen.set(false);
        this.toast.show('Đã tạo tài khoản', 'success');
        this.loadUsers();
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.toast.show(this.readError(err, 'Không tạo được tài khoản'), 'error');
      }
    });
  }

  formatDate(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleDateString('vi-VN') : '—';
  }

  formatDateTime(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
  }

  private compare(a: UserProfileItem, b: UserProfileItem, key: SortKey): number {
    if (key === 'username') return a.username.localeCompare(b.username, 'vi');
    if (key === 'email') return a.email.localeCompare(b.email, 'vi');
    if (key === 'streak') return (a.current_streak ?? 0) - (b.current_streak ?? 0);
    if (key === 'lastLogin') return this.time(a.last_login_at) - this.time(b.last_login_at);
    return this.time(a.created_at) - this.time(b.created_at);
  }

  private time(value?: string | Date | null): number {
    return value ? new Date(value).getTime() : 0;
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
