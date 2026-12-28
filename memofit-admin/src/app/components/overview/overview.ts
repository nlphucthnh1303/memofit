import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { Observable, map, shareReplay } from 'rxjs';
import { AnalyticsService } from '../../services/analytics.service';
import { BillingService } from '../../services/billing.service';
import { QuestionsService } from '../../services/questions.service';
import { UsersService } from '../../services/users.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ExecutiveOverview, RecentUserItem } from '../../models/analytics.model';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { UI_KIT } from '../../shared/ui';

type QueueId = 'pendingOrders' | 'expiringSubscriptions' | 'pendingQuestions' | 'unverifiedAccounts' | 'bannedAccounts';

interface QueueState {
  count: number | null;
  error: string | null;
}

const dayMs = 86400000;
const emptyQueues = (): Record<QueueId, QueueState> => ({
  pendingOrders: { count: null, error: null },
  expiringSubscriptions: { count: null, error: null },
  pendingQuestions: { count: null, error: null },
  unverifiedAccounts: { count: null, error: null },
  bannedAccounts: { count: null, error: null }
});

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, MatIconModule, ErrorStateComponent, PageHeaderComponent, LabelPipe, ...UI_KIT],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Overview implements OnInit {
  private readonly analyticsService = inject(AnalyticsService);
  private readonly billingService = inject(BillingService);
  private readonly questionsService = inject(QuestionsService);
  private readonly usersService = inject(UsersService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly overview = signal<ExecutiveOverview | null>(null);
  readonly recentUsers = signal<RecentUserItem[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly queues = signal<Record<QueueId, QueueState>>(emptyQueues());

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.refresh();
  }

  refresh(): void {
    this.loadOverview();
    this.loadQueues();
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
        this.errorMessage.set(this.readError(err, 'Không thể tải số liệu tổng quan'));
        this.isLoading.set(false);
      }
    });
  }

  loadQueues(): void {
    this.queues.set(emptyQueues());
    this.resolveQueue(
      'pendingOrders',
      this.billingService.getOrders({ page: 1, limit: 1, status: 'PENDING' }).pipe(map((res) => res.meta?.total ?? res.data.length))
    );
    this.resolveQueue(
      'expiringSubscriptions',
      this.billingService.getActiveSubscriptions({ page: 1, limit: 100 }).pipe(
        map((res) => {
          const limit = Date.now() + 7 * dayMs;
          return (res.data || []).filter((item) => new Date(item.end_date).getTime() <= limit).length;
        })
      )
    );
    this.resolveQueue(
      'pendingQuestions',
      this.questionsService.getQuestions({ is_approved: false, page: 1, limit: 1 }).pipe(
        map((res) => {
          const total = (res.meta as { total?: number } | undefined)?.total;
          return typeof total === 'number' ? total : Array.isArray(res.data) ? res.data.length : 0;
        })
      )
    );
    const accounts$ = this.usersService.getUsersPage({ page: 1, limit: 100 }).pipe(shareReplay(1));
    this.resolveQueue(
      'unverifiedAccounts',
      accounts$.pipe(map((res) => (res.data || []).filter((user) => user.status === 'PENDING_VERIFICATION').length))
    );
    this.resolveQueue('bannedAccounts', accounts$.pipe(map((res) => (res.data || []).filter((user) => user.status === 'BANNED').length)));
  }

  formatDate(value?: string | Date | null): string {
    return value ? new Date(value).toLocaleDateString('vi-VN') : '—';
  }

  private resolveQueue(id: QueueId, source: Observable<number>): void {
    source.subscribe({
      next: (count) => this.queues.update((current) => ({ ...current, [id]: { count, error: null } })),
      error: (err: HttpErrorResponse) =>
        this.queues.update((current) => ({ ...current, [id]: { count: null, error: this.readError(err, 'Không tải được') } }))
    });
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
