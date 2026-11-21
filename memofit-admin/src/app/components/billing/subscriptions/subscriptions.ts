import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { BillingService } from '../../../services/billing.service';
import { UserSubscriptionItem } from '../../../models/billing.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-billing-subscriptions',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './subscriptions.html'
})
export class SubscriptionsComponent implements OnInit {
  private billingService = inject(BillingService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  subscriptions: UserSubscriptionItem[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  isScanning = false;
  searchKeyword = '';
  page = 1;
  limit = 15;
  total = 0;
  scanMessage = '';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadSubscriptions();
    }
  }

  loadSubscriptions(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.billingService
      .getActiveSubscriptions({ page: this.page, limit: this.limit, search: this.searchKeyword })
      .subscribe({
        next: (res) => {
          this.subscriptions = (Array.isArray(res.data) ? res.data : (res.data as unknown as { items?: UserSubscriptionItem[] })?.items) || [];
          this.total = res.meta?.total || (res.data as unknown as { pagination?: { total?: number } })?.pagination?.total || this.subscriptions.length;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách thuê bao';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  onSearch(): void {
    this.page = 1;
    this.loadSubscriptions();
  }

  triggerScan(): void {
    this.isScanning = true;
    this.billingService.triggerCronExpire().subscribe({
      next: (res) => {
        this.isScanning = false;
        const count = res.data?.expiredCount || 0;
        this.scanMessage = `Đã quét và chuyển trạng thái ${count} thuê bao hết hạn`;
        this.loadSubscriptions();
        setTimeout(() => {
          this.scanMessage = '';
          this.cdr.detectChanges();
        }, 4000);
      },
      error: () => {
        this.isScanning = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatDate(dateVal?: string | Date | null): string {
    if (!dateVal) return '-';
    return new Date(dateVal).toLocaleDateString('vi-VN');
  }
}
