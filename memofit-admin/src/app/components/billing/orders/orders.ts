import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { BillingService } from '../../../services/billing.service';
import { ReferenceDataService } from '../../../services/reference-data.service';
import { SubscriptionOrderItem } from '../../../models/billing.model';
import { BusinessReference } from '../../../models/business-reference.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { labelFor } from '../../../shared/labels';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { BadgeTone, TabItem, UI_KIT } from '../../../shared/ui';

const ALL_STATUS = 'ALL';
const dayMs = 86400000;

@Component({
  selector: 'app-billing-orders',
  standalone: true,
  imports: [FormsModule, RouterLink, ErrorStateComponent, PageHeaderComponent, LabelPipe, ...UI_KIT],
  templateUrl: './orders.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrdersComponent implements OnInit {
  private readonly billingService = inject(BillingService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly toast = inject(ToastService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly orders = signal<SubscriptionOrderItem[]>([]);
  readonly reference = signal<BusinessReference | null>(null);
  readonly statusTotals = signal<Record<string, number>>({});
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly activeStatus = signal(ALL_STATUS);
  readonly rangeFilter = signal(0);
  readonly searchKeyword = signal('');
  readonly page = signal(1);
  readonly limit = signal(50);
  readonly total = signal(0);
  readonly selectedOrder = signal<SubscriptionOrderItem | null>(null);
  readonly isReconciling = signal(false);

  readonly statusTabs = computed<TabItem[]>(() => [
    { id: ALL_STATUS, label: 'Tất cả', count: this.statusTotals()[ALL_STATUS] ?? null },
    ...(this.reference()?.orderStatuses ?? []).map((status) => ({
      id: status,
      label: labelFor('orderStatus', status),
      count: this.statusTotals()[status] ?? null
    }))
  ]);

  readonly visibleOrders = computed(() => {
    const keyword = this.searchKeyword().trim().toLowerCase();
    const range = this.rangeFilter();
    const after = range > 0 ? Date.now() - range * dayMs : 0;
    return this.orders().filter((order) => {
      if (after && (!order.createdAt || new Date(order.createdAt).getTime() < after)) return false;
      if (!keyword) return true;
      const haystack = `${order.orderCode ?? ''} ${order.user?.username ?? ''} ${order.user?.email ?? ''}`.toLowerCase();
      return haystack.includes(keyword);
    });
  });

  readonly pageAmounts = computed(() => {
    const totals: Record<string, number> = {};
    for (const order of this.visibleOrders()) {
      totals[order.status] = (totals[order.status] ?? 0) + (order.amount || 0);
    }
    return totals;
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.limit())));

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => {
        this.reference.set(data);
        this.loadStatusTotals();
      },
      error: () => this.reference.set(null)
    });
    this.loadOrders();
  }

  refresh(): void {
    this.loadOrders();
    this.loadStatusTotals();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const status = this.activeStatus() === ALL_STATUS ? '' : this.activeStatus();
    this.billingService.getOrders({ page: this.page(), limit: this.limit(), status }).subscribe({
      next: (res) => {
        const rows = Array.isArray(res.data) ? res.data : [];
        this.orders.set(rows);
        this.total.set(res.meta?.total ?? rows.length);
        const selected = this.selectedOrder();
        this.selectedOrder.set(selected ? rows.find((order) => order.id === selected.id) ?? null : null);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.orders.set([]);
        this.errorMessage.set(this.readError(err, 'Không thể tải danh sách đơn hàng'));
        this.isLoading.set(false);
      }
    });
  }

  loadStatusTotals(): void {
    const statuses = this.reference()?.orderStatuses ?? [];
    const requests = [ALL_STATUS, ...statuses].map((status) =>
      this.billingService.getOrders({ page: 1, limit: 1, status: status === ALL_STATUS ? '' : status })
    );
    forkJoin(requests).subscribe({
      next: (responses) => {
        const totals: Record<string, number> = {};
        [ALL_STATUS, ...statuses].forEach((status, index) => {
          const meta = responses[index].meta;
          if (typeof meta?.total === 'number') totals[status] = meta.total;
        });
        this.statusTotals.set(totals);
      },
      error: () => this.statusTotals.set({})
    });
  }

  selectStatus(status: string): void {
    if (status === this.activeStatus()) return;
    this.activeStatus.set(status);
    this.page.set(1);
    this.selectedOrder.set(null);
    this.loadOrders();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    this.page.set(page);
    this.loadOrders();
  }

  statusTone(status: string): BadgeTone {
    if (status === 'PAID') return 'success';
    if (status === 'PENDING') return 'warning';
    return 'neutral';
  }

  minutesToPay(order: SubscriptionOrderItem): string {
    if (!order.createdAt || !order.paidAt) return '—';
    const minutes = Math.max(0, Math.round((new Date(order.paidAt).getTime() - new Date(order.createdAt).getTime()) / 60000));
    return `${minutes} phút`;
  }

  copyOrderCode(order: SubscriptionOrderItem): void {
    const code = String(order.orderCode ?? '');
    navigator.clipboard.writeText(code).then(
      () => this.toast.show('Đã sao chép mã đơn', 'success'),
      () => this.toast.show('Trình duyệt không cho phép sao chép', 'error')
    );
  }

  reconcile(order: SubscriptionOrderItem): void {
    this.isReconciling.set(true);
    this.billingService.reconcileOrder(order.id).subscribe({
      next: () => {
        this.isReconciling.set(false);
        this.toast.show('Đã đối soát đơn với Stripe', 'success');
        this.refresh();
      },
      error: (err: HttpErrorResponse) => {
        this.isReconciling.set(false);
        this.toast.show(this.readError(err, 'Không đối soát được đơn hàng'), 'error');
      }
    });
  }

  approve(order: SubscriptionOrderItem): void {
    this.isReconciling.set(true);
    this.billingService.approveOrder(order.id).subscribe({
      next: () => {
        this.isReconciling.set(false);
        this.toast.show('Đã duyệt đơn và kích hoạt gói Pro', 'success');
        this.refresh();
      },
      error: (err: HttpErrorResponse) => {
        this.isReconciling.set(false);
        this.toast.show(this.readError(err, 'Không thể duyệt đơn hàng'), 'error');
      }
    });
  }

  formatPrice(amount?: number | null): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }

  formatDateTime(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
