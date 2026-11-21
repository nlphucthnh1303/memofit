import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { BillingService } from '../../../services/billing.service';
import { SubscriptionOrderItem } from '../../../models/billing.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-billing-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './orders.html'
})
export class OrdersComponent implements OnInit {
  private billingService = inject(BillingService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  orders: SubscriptionOrderItem[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  selectedStatus = '';
  page = 1;
  limit = 20;
  total = 0;

  totalRevenue = 0;
  paidCount = 0;
  pendingCount = 0;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadOrders();
    }
  }

  loadOrders(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.billingService
      .getOrders({ page: this.page, limit: this.limit, status: this.selectedStatus })
      .subscribe({
        next: (res) => {
          this.orders = (Array.isArray(res.data) ? res.data : (res.data as unknown as { items?: SubscriptionOrderItem[] })?.items) || [];
          this.total = res.meta?.total || (res.data as unknown as { pagination?: { total?: number } })?.pagination?.total || this.orders.length;
          this.computeStats();
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách đơn hàng';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  computeStats(): void {
    let rev = 0;
    let paid = 0;
    let pending = 0;
    for (const o of this.orders) {
      if (o.status === 'PAID') {
        rev += o.amount || 0;
        paid++;
      } else if (o.status === 'PENDING') {
        pending++;
      }
    }
    this.totalRevenue = rev;
    this.paidCount = paid;
    this.pendingCount = pending;
  }

  onFilterStatus(status: string): void {
    this.selectedStatus = status;
    this.page = 1;
    this.loadOrders();
  }

  formatPrice(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  formatDate(dateVal?: string | Date | null): string {
    if (!dateVal) return '-';
    return new Date(dateVal).toLocaleString('vi-VN');
  }
}
