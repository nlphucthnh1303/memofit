import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { AnalyticsService } from '../../services/analytics.service';
import { BillingService } from '../../services/billing.service';
import { ReferenceDataService } from '../../services/reference-data.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ExecutiveOverview, ExecutiveSeriesPoint } from '../../models/analytics.model';
import { BusinessReference } from '../../models/business-reference.model';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { TabItem, UI_KIT } from '../../shared/ui';

interface PlanShare {
  code: string;
  name: string;
  count: number;
}

@Component({
  selector: 'app-executive-analytics',
  standalone: true,
  imports: [ErrorStateComponent, PageHeaderComponent, LabelPipe, ...UI_KIT],
  templateUrl: './executive-analytics.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExecutiveAnalyticsComponent implements OnInit {
  private readonly analyticsService = inject(AnalyticsService);
  private readonly billingService = inject(BillingService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly overview = signal<ExecutiveOverview | null>(null);
  readonly reference = signal<BusinessReference | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly orderTotals = signal<Record<string, number>>({});
  readonly orderTotalsError = signal<string | null>(null);

  readonly planShares = signal<PlanShare[]>([]);
  readonly planSampleSize = signal(0);
  readonly planSharesError = signal<string | null>(null);

  readonly seriesDays = signal('');
  readonly series = signal<ExecutiveSeriesPoint[]>([]);
  readonly isSeriesLoading = signal(false);
  readonly seriesError = signal<string | null>(null);

  readonly seriesTabs = computed<TabItem[]>(() =>
    (this.reference()?.seriesRanges ?? []).map((range) => ({ id: String(range.days), label: range.label }))
  );

  readonly paidOrders = computed(() => this.orderTotals()['PAID'] ?? null);
  readonly paidRate = computed(() => this.ratio(this.paidOrders(), this.overview()?.totalOrders ?? null));
  readonly averageOrderValue = computed(() => {
    const paid = this.paidOrders();
    const revenue = this.overview()?.totalRevenueVnd ?? null;
    return paid && revenue !== null ? Math.round(revenue / paid) : null;
  });
  readonly activeLearnerRate = computed(() =>
    this.ratio(this.overview()?.totalActiveLearners ?? null, this.overview()?.totalUsers ?? null)
  );
  readonly proRate = computed(() => this.ratio(this.overview()?.activeSubscriptions ?? null, this.overview()?.totalUsers ?? null));
  readonly seriesTotals = computed(() =>
    this.series().reduce(
      (totals, point) => ({
        newLearners: totals.newLearners + point.newLearners,
        paidOrders: totals.paidOrders + point.paidOrders,
        revenueVnd: totals.revenueVnd + point.revenueVnd
      }),
      { newLearners: 0, paidOrders: 0, revenueVnd: 0 }
    )
  );

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => {
        this.reference.set(data);
        this.loadOrderTotals();
        const firstRange = data.seriesRanges[0];
        if (firstRange) this.selectSeries(String(firstRange.days));
      },
      error: () => this.reference.set(null)
    });
    this.loadAnalytics();
    this.loadPlanShares();
  }

  refresh(): void {
    this.loadAnalytics();
    this.loadOrderTotals();
    this.loadPlanShares();
    if (this.seriesDays()) this.loadSeries();
  }

  loadAnalytics(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.analyticsService.getExecutiveOverview().subscribe({
      next: (res) => {
        this.overview.set(res.data?.overview || null);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải báo cáo điều hành'));
        this.isLoading.set(false);
      }
    });
  }

  loadOrderTotals(): void {
    const statuses = this.reference()?.orderStatuses ?? [];
    if (statuses.length === 0) return;
    this.orderTotalsError.set(null);
    forkJoin(statuses.map((status) => this.billingService.getOrders({ page: 1, limit: 1, status }))).subscribe({
      next: (responses) => {
        const totals: Record<string, number> = {};
        statuses.forEach((status, index) => {
          const total = responses[index].meta?.total;
          if (typeof total === 'number') totals[status] = total;
        });
        this.orderTotals.set(totals);
      },
      error: (err: HttpErrorResponse) => this.orderTotalsError.set(this.readError(err, 'Không tải được số đơn theo trạng thái'))
    });
  }

  loadPlanShares(): void {
    this.planSharesError.set(null);
    this.billingService.getActiveSubscriptions({ page: 1, limit: 100 }).subscribe({
      next: (res) => {
        const rows = res.data || [];
        const groups = new Map<string, PlanShare>();
        for (const row of rows) {
          const code = row.plan?.plan_code ?? String(row.plan_id);
          const current = groups.get(code) ?? { code, name: row.plan?.name ?? code, count: 0 };
          current.count += 1;
          groups.set(code, current);
        }
        this.planShares.set(Array.from(groups.values()).sort((a, b) => b.count - a.count));
        this.planSampleSize.set(rows.length);
      },
      error: (err: HttpErrorResponse) => this.planSharesError.set(this.readError(err, 'Không tải được thuê bao theo gói'))
    });
  }

  selectSeries(days: string): void {
    this.seriesDays.set(days);
    this.loadSeries();
  }

  loadSeries(): void {
    this.isSeriesLoading.set(true);
    this.seriesError.set(null);
    this.analyticsService.getExecutiveSeries(Number(this.seriesDays())).subscribe({
      next: (res) => {
        this.series.set(Array.isArray(res.data) ? res.data : []);
        this.isSeriesLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.series.set([]);
        this.seriesError.set(this.readError(err, 'Không tải được số liệu theo ngày'));
        this.isSeriesLoading.set(false);
      }
    });
  }

  share(count: number): string {
    const total = this.planSampleSize();
    return total > 0 ? `${Math.round((count / total) * 100)}%` : '—';
  }

  formatPrice(amount?: number | null): string {
    if (amount === null || amount === undefined) return '—';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  formatCount(value?: number | null): string {
    return value === null || value === undefined ? '—' : new Intl.NumberFormat('vi-VN').format(value);
  }

  formatDate(value: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (match) return `${Number(match[3])}/${Number(match[2])}/${match[1]}`;
    return new Date(value).toLocaleDateString('vi-VN');
  }

  private ratio(part: number | null, whole: number | null): string {
    if (part === null || whole === null || whole === 0) return '—';
    return `${Math.round((part / whole) * 100)}%`;
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
