import { ChangeDetectionStrategy, Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { AnalyticsService } from '../../services/analytics.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ExecutiveOverview, RecentUserItem } from '../../models/analytics.model';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Overview implements OnInit {
  private analyticsService = inject(AnalyticsService);
  private platformId = inject(PLATFORM_ID);

  overview = signal<ExecutiveOverview | null>(null);
  recentUsers = signal<RecentUserItem[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadOverview();
    }
  }

  loadOverview(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.analyticsService.getExecutiveOverview().subscribe({
      next: (res) => {
        this.overview.set(res.data?.overview || null);
        this.recentUsers.set(res.data?.recentUsers || []);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        const msg = err?.error?.error?.message || err?.error?.message || 'Không thể tải dữ liệu phân tích tổng quan';
        this.errorMessage.set(msg);
        this.isLoading.set(false);
      }
    });
  }

  formatPrice(amount: number | null | undefined): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }

  formatDate(dateVal?: string | Date | null): string {
    if (!dateVal) return '-';
    return new Date(dateVal).toLocaleDateString('vi-VN');
  }
}
