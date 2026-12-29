import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { AnalyticsService } from '../../services/analytics.service';
import { BillingService } from '../../services/billing.service';
import { ReferenceDataService } from '../../services/reference-data.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ExecutiveOverview, ExecutiveSeriesPoint } from '../../models/analytics.model';
import { BusinessReference } from '../../models/business-reference.model';
import { getStoredUserSession } from '../../guards/role-routes';
import { labelFor } from '../../shared/labels';
import { TabItem, UI_KIT } from '../../shared/ui';

type SeriesMetric = 'revenueVnd' | 'paidOrders' | 'newLearners';

interface PlanShare {
  code: string;
  name: string;
  count: number;
}

interface SeriesBar {
  point: ExecutiveSeriesPoint;
  value: number;
  heightPct: number;
  shortDate: string;
  fullDate: string;
  showLabel: boolean;
}

interface DonutSlice {
  key: string;
  label: string;
  subLabel?: string;
  count: number;
  percent: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

interface PartBar {
  part: string;
  shortLabel: string;
  fullLabel: string;
  count: number;
  percent: number;
  heightPct: number;
}

const DONUT_RADIUS = 52;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
const ORDER_STATUS_COLORS: Record<string, string> = {
  PAID: '#137a75',
  PENDING: '#d97706',
  CANCELLED: '#94a3b8',
  EXPIRED: '#dc2626',
  FAILED: '#dc2626'
};
const PLAN_DONUT_COLORS = ['#137a75', '#0284c7', '#d97706', '#7c3aed', '#10b981'];
const PART_SHORT_LABELS: Record<string, string> = {
  PART_1: 'P1',
  PART_2: 'P2',
  PART_3: 'P3',
  PART_4: 'P4',
  PART_5: 'P5',
  PART_6: 'P6',
  PART_7: 'P7',
  GRAMMAR: 'Ngữ pháp',
  OTHER: 'Khác'
};
const PART_FULL_LABELS: Record<string, string> = {
  PART_1: 'Part 1',
  PART_2: 'Part 2',
  PART_3: 'Part 3',
  PART_4: 'Part 4',
  PART_5: 'Part 5',
  PART_6: 'Part 6',
  PART_7: 'Part 7',
  GRAMMAR: 'Ngữ pháp',
  OTHER: 'Khác'
};

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [RouterLink, ErrorStateComponent, PageHeaderComponent, ...UI_KIT],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Overview implements OnInit {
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
  readonly activeMetric = signal<SeriesMetric>('revenueVnd');
  readonly hoveredPoint = signal<ExecutiveSeriesPoint | null>(null);

  readonly canAnalytics = signal(true);
  readonly canOrders = signal(true);
  readonly canBilling = signal(true);

  readonly seriesTabs = computed<TabItem[]>(() =>
    (this.reference()?.seriesRanges ?? []).map((range) => ({ id: String(range.days), label: range.label }))
  );

  readonly paidOrders = computed(() => this.orderTotals()['PAID'] ?? null);
  readonly paidRate = computed(() => this.ratio(this.paidOrders(), this.overview()?.totalOrders ?? null));
  readonly paidPercent = computed(() => this.percentNum(this.paidOrders(), this.overview()?.totalOrders ?? null));
  readonly averageOrderValue = computed(() => {
    const paid = this.paidOrders();
    const revenue = this.overview()?.totalRevenueVnd ?? null;
    return paid && revenue !== null ? Math.round(revenue / paid) : null;
  });
  readonly activeLearnerRate = computed(() =>
    this.ratio(this.overview()?.totalActiveLearners ?? null, this.overview()?.totalUsers ?? null)
  );
  readonly activeLearnerPercent = computed(() =>
    this.percentNum(this.overview()?.totalActiveLearners ?? null, this.overview()?.totalUsers ?? null)
  );
  readonly proRate = computed(() =>
    this.ratio(this.overview()?.activeSubscriptions ?? null, this.overview()?.totalUsers ?? null)
  );
  readonly proPercent = computed(() =>
    this.percentNum(this.overview()?.activeSubscriptions ?? null, this.overview()?.totalUsers ?? null)
  );
  readonly aiTodayPercent = computed(() =>
    this.percentNum(this.overview()?.aiCallsToday ?? null, this.overview()?.aiCallsTotal ?? null)
  );
  readonly orderDonutSlices = computed<DonutSlice[]>(() => {
    const statuses = this.reference()?.orderStatuses ?? [];
    const totals = this.orderTotals();
    return this.buildDonutSlices(
      statuses.map((status) => ({
        key: status,
        label: labelFor('orderStatus', status),
        count: totals[status] ?? 0,
        color: ORDER_STATUS_COLORS[status] ?? '#64748b'
      }))
    );
  });
  readonly planDonutSlices = computed<DonutSlice[]>(() =>
    this.buildDonutSlices(
      this.planShares().map((plan, index) => ({
        key: plan.code,
        label: plan.name,
        subLabel: plan.code,
        count: plan.count,
        color: PLAN_DONUT_COLORS[index % PLAN_DONUT_COLORS.length]
      }))
    )
  );
  readonly totalQuestionsCount = computed(() =>
    (this.overview()?.questionsByPart ?? []).reduce((sum, item) => sum + item.count, 0)
  );
  readonly partBars = computed<PartBar[]>(() => {
    const list = this.overview()?.questionsByPart ?? [];
    const max = list.reduce((m, item) => Math.max(m, item.count), 0);
    const total = this.totalQuestionsCount();
    return list.map((item) => ({
      part: item.part,
      shortLabel: PART_SHORT_LABELS[item.part] ?? item.part,
      fullLabel: PART_FULL_LABELS[item.part] ?? item.part,
      count: item.count,
      percent: total > 0 ? Math.round((item.count / total) * 100) : 0,
      heightPct: item.count > 0 && max > 0 ? Math.max(6, Math.round((item.count / max) * 100)) : 0
    }));
  });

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
  readonly seriesScaleMax = computed(() => {
    const metric = this.activeMetric();
    const rawMax = this.series().reduce((m, point) => Math.max(m, point[metric] || 0), 0);
    if (metric === 'revenueVnd') {
      if (rawMax <= 0) return 100000;
      const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
      return Math.ceil(rawMax / magnitude) * magnitude;
    }
    if (rawMax <= 4) return 4;
    return Math.ceil(rawMax / 4) * 4;
  });
  readonly seriesTicks = computed(() => {
    const max = this.seriesScaleMax();
    return [max, Math.round(max * 0.75), Math.round(max * 0.5), Math.round(max * 0.25), 0];
  });
  readonly seriesBars = computed<SeriesBar[]>(() => {
    const points = this.series();
    const metric = this.activeMetric();
    const max = this.seriesScaleMax();
    const len = points.length;
    const step = len <= 10 ? 1 : len <= 35 ? 5 : 15;
    return points.map((point, idx) => {
      const value = point[metric] || 0;
      const heightPct = value > 0 && max > 0 ? Math.max(6, Math.round((value / max) * 100)) : 0;
      return {
        point,
        value,
        heightPct,
        shortDate: this.formatShortDate(point.date),
        fullDate: this.formatDate(point.date),
        showLabel: idx === 0 || idx === len - 1 || idx % step === 0
      };
    });
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.syncPermissions();
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => {
        this.reference.set(data);
        if (this.canOrders()) this.loadOrderTotals();
        const firstRange = data.seriesRanges[0];
        if (firstRange && this.canAnalytics()) this.selectSeries(String(firstRange.days));
      },
      error: () => this.reference.set(null)
    });
    this.refresh();
  }

  refresh(): void {
    if (this.canAnalytics()) {
      this.loadOverview();
      if (this.seriesDays()) this.loadSeries();
    }
    if (this.canOrders()) this.loadOrderTotals();
    if (this.canBilling()) this.loadPlanShares();
  }

  loadOverview(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.analyticsService.getExecutiveOverview().subscribe({
      next: (res) => {
        this.overview.set(res.data?.overview || null);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải số liệu tổng quan'));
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
      error: (err: HttpErrorResponse) =>
        this.orderTotalsError.set(this.readError(err, 'Không tải được số đơn theo trạng thái'))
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
      error: (err: HttpErrorResponse) =>
        this.planSharesError.set(this.readError(err, 'Không tải được thuê bao theo gói'))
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

  selectMetric(metric: SeriesMetric): void {
    this.activeMetric.set(metric);
  }

  formatPrice(amount?: number | null): string {
    if (amount === null || amount === undefined) return '—';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  formatCount(value?: number | null): string {
    return value === null || value === undefined ? '—' : new Intl.NumberFormat('vi-VN').format(value);
  }

  formatAxisTick(value: number): string {
    if (this.activeMetric() !== 'revenueVnd') return this.formatCount(value);
    if (value === 0) return '0';
    if (value >= 1000000) {
      const m = value / 1000000;
      return `${Number.isInteger(m) ? m : m.toFixed(1)}tr`;
    }
    return `${Math.round(value / 1000)}k`;
  }

  formatShortDate(value: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (match) return `${Number(match[3])}/${Number(match[2])}`;
    return new Date(value).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' });
  }

  formatDate(value?: string | Date | null): string {
    if (!value) return '—';
    if (typeof value === 'string') {
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
      if (match) return `${Number(match[3])}/${Number(match[2])}/${match[1]}`;
    }
    return new Date(value).toLocaleDateString('vi-VN');
  }

  private syncPermissions(): void {
    const session = getStoredUserSession();
    const has = (moduleCode: string) =>
      session.isSuperAdmin ||
      session.permissions.includes('*') ||
      session.permissions.some((p) => p === `${moduleCode}.READ` || p === `${moduleCode}.ALL` || p.startsWith(`${moduleCode}.`));
    this.canAnalytics.set(has('ANALYTICS'));
    this.canOrders.set(has('ORDERS'));
    this.canBilling.set(has('BILLING'));
  }

  private buildDonutSlices(
    entries: { key: string; label: string; subLabel?: string; count: number; color: string }[]
  ): DonutSlice[] {
    const sum = entries.reduce((acc, item) => acc + item.count, 0);
    let offset = 0;
    return entries.map((item) => {
      const ratio = sum > 0 ? item.count / sum : 0;
      const dash = ratio * DONUT_CIRCUMFERENCE;
      const slice: DonutSlice = {
        key: item.key,
        label: item.label,
        subLabel: item.subLabel,
        count: item.count,
        percent: sum > 0 ? Math.round(ratio * 100) : 0,
        color: item.color,
        dashArray: `${dash.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`,
        dashOffset: -offset
      };
      offset += dash;
      return slice;
    });
  }

  private ratio(part: number | null, whole: number | null): string {
    if (part === null || whole === null || whole === 0) return '—';
    return `${Math.round((part / whole) * 100)}%`;
  }

  private percentNum(part: number | null, whole: number | null): number {
    if (part === null || whole === null || whole === 0) return 0;
    return Math.min(100, Math.max(0, Math.round((part / whole) * 100)));
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
