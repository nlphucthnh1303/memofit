import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { BillingService } from '../../../services/billing.service';
import { ReferenceDataService } from '../../../services/reference-data.service';
import { UserSubscriptionItem } from '../../../models/billing.model';
import { BusinessReference } from '../../../models/business-reference.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { labelFor } from '../../../shared/labels';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { DialogService } from '../../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../../shared/ui/dialog/confirm-dialog.component';
import { TabItem, UI_KIT } from '../../../shared/ui';

const ACTIVE_STATUS = 'ACTIVE';
const dayMs = 86400000;

@Component({
  selector: 'app-billing-subscriptions',
  standalone: true,
  imports: [FormsModule, RouterLink, ErrorStateComponent, PageHeaderComponent, FormFieldComponent, LabelPipe, ...UI_KIT],
  templateUrl: './subscriptions.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubscriptionsComponent implements OnInit {
  private readonly billingService = inject(BillingService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly subscriptions = signal<UserSubscriptionItem[]>([]);
  readonly reference = signal<BusinessReference | null>(null);
  readonly statuses = signal<string[]>([ACTIVE_STATUS]);
  readonly activeStatus = signal(ACTIVE_STATUS);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isScanning = signal(false);
  readonly searchKeyword = signal('');
  readonly planFilter = signal('');
  readonly horizonFilter = signal(0);
  readonly page = signal(1);
  readonly limit = signal(50);
  readonly total = signal(0);

  readonly extendTarget = signal<UserSubscriptionItem | null>(null);
  readonly extendDays = signal<number | null>(null);
  readonly isSubmitting = signal(false);

  readonly statusTabs = computed<TabItem[]>(() =>
    this.statuses().map((status) => ({
      id: status,
      label: labelFor('subscriptionStatus', status),
      count: status === this.activeStatus() && !this.errorMessage() ? this.total() : null
    }))
  );

  readonly planOptions = computed(() => {
    const names = new Map<string, string>();
    for (const item of this.subscriptions()) {
      if (item.plan) names.set(item.plan.plan_code, item.plan.name);
    }
    return Array.from(names, ([code, name]) => ({ code, name }));
  });

  readonly visibleSubscriptions = computed(() => {
    const plan = this.planFilter();
    const horizon = this.horizonFilter();
    return this.subscriptions().filter((item) => {
      if (plan && item.plan?.plan_code !== plan) return false;
      if (horizon > 0) {
        const remaining = this.remainingDays(item);
        if (remaining < 0 || remaining > horizon) return false;
      }
      return true;
    });
  });

  readonly expiringSoon = computed(() => this.countExpiringWithin(7));
  readonly expiringMonth = computed(() => this.countExpiringWithin(30));
  readonly autoRenewCount = computed(() => this.subscriptions().filter((item) => item.is_auto_renew).length);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.limit())));

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => {
        this.reference.set(data);
        if (data.subscriptionStatuses?.length) this.statuses.set(data.subscriptionStatuses);
      },
      error: () => this.reference.set(null)
    });
    this.loadSubscriptions();
  }

  loadSubscriptions(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const query = { page: this.page(), limit: this.limit(), search: this.searchKeyword().trim() };
    const request =
      this.activeStatus() === ACTIVE_STATUS
        ? this.billingService.getActiveSubscriptions(query)
        : this.billingService.getSubscriptionsByStatus({ ...query, status: this.activeStatus() });
    request.subscribe({
      next: (res) => {
        const rows = Array.isArray(res.data) ? res.data : [];
        this.subscriptions.set(rows);
        this.total.set(res.meta?.total ?? rows.length);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.subscriptions.set([]);
        this.total.set(0);
        this.errorMessage.set(this.readError(err, 'Không thể tải danh sách thuê bao'));
        this.isLoading.set(false);
      }
    });
  }

  selectStatus(status: string): void {
    if (status === this.activeStatus()) return;
    this.activeStatus.set(status);
    this.page.set(1);
    this.planFilter.set('');
    this.horizonFilter.set(0);
    this.loadSubscriptions();
  }

  submitSearch(): void {
    this.page.set(1);
    this.loadSubscriptions();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    this.page.set(page);
    this.loadSubscriptions();
  }

  remainingDays(item: UserSubscriptionItem): number {
    return Math.ceil((new Date(item.end_date).getTime() - Date.now()) / dayMs);
  }

  remainingLabel(item: UserSubscriptionItem): string {
    const days = this.remainingDays(item);
    if (days < 0) return `Quá hạn ${Math.abs(days)} ngày`;
    if (days === 0) return 'Hết hạn hôm nay';
    return `Còn ${days} ngày`;
  }

  triggerScan(): void {
    this.isScanning.set(true);
    this.billingService.triggerCronExpire().subscribe({
      next: (res) => {
        this.isScanning.set(false);
        this.toast.show(`Đã chuyển ${res.data?.expiredCount || 0} thuê bao quá hạn sang hết hạn`, 'success');
        this.loadSubscriptions();
      },
      error: (err: HttpErrorResponse) => {
        this.isScanning.set(false);
        this.toast.show(this.readError(err, 'Không quét được thuê bao hết hạn'), 'error');
      }
    });
  }

  openExtend(item: UserSubscriptionItem): void {
    this.extendTarget.set(item);
    this.extendDays.set(null);
  }

  submitExtend(): void {
    const target = this.extendTarget();
    const days = this.extendDays();
    if (!target || !days || days < 1) {
      this.toast.show('Nhập số ngày gia hạn', 'error');
      return;
    }
    this.isSubmitting.set(true);
    this.billingService.extendSubscription(target.id, days).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.extendTarget.set(null);
        this.toast.show('Đã gia hạn thuê bao', 'success');
        this.loadSubscriptions();
      },
      error: (err: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        this.toast.show(this.readError(err, 'Không gia hạn được thuê bao'), 'error');
      }
    });
  }

  cancelSubscription(item: UserSubscriptionItem): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Hủy thuê bao',
        message: `Thuê bao #${item.id} của ${item.user?.username || 'học viên'} sẽ ngừng hiệu lực ngay.`,
        type: 'error',
        confirmText: 'Hủy thuê bao'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      this.billingService.cancelSubscription(item.id).subscribe({
        next: () => {
          this.toast.show('Đã hủy thuê bao', 'success');
          this.loadSubscriptions();
        },
        error: (err: HttpErrorResponse) => this.toast.show(this.readError(err, 'Không hủy được thuê bao'), 'error')
      });
    });
  }

  formatDate(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleDateString('vi-VN') : '—';
  }

  private countExpiringWithin(days: number): number {
    return this.subscriptions().filter((item) => {
      const remaining = this.remainingDays(item);
      return remaining >= 0 && remaining <= days;
    }).length;
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
