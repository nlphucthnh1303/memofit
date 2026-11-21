import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { AnalyticsService } from '../../services/analytics.service';
import { ExecutiveOverview, RecentUserItem } from '../../models/analytics.model';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-executive-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './executive-analytics.html'
})
export class ExecutiveAnalyticsComponent implements OnInit {
  private analyticsService = inject(AnalyticsService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  overview: ExecutiveOverview | null = null;
  recentUsers: RecentUserItem[] = [];
  isLoading = false;
  errorMessage: string | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadAnalytics();
    }
  }

  loadAnalytics(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.analyticsService.getExecutiveOverview().subscribe({
      next: (res) => {
        this.overview = res.data?.overview || null;
        this.recentUsers = res.data?.recentUsers || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err?.error?.error?.message || err?.error?.message || 'Không thể tải báo cáo điều hành';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatPrice(amount?: number | null): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }

  formatDate(dateVal?: string | Date | null): string {
    if (!dateVal) return '-';
    return new Date(dateVal).toLocaleDateString('vi-VN');
  }
}
