import React, { useEffect, useState } from 'react';
import { CheckCircle, ArrowRight, ArrowsClockwise } from '@phosphor-icons/react';
import { srsService, type SrsDueItem } from '../../services/srsService';
import { useGameStore } from '../../stores/gameStore';
import { type ApiError } from '../../services/apiClient';
import { SrsFlashcardSession } from './SrsFlashcardSession';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/button';
import { PageHeader } from '../../components/layout/PageHeader';
import { Badge } from '../../components/ui/badge';
import { formatMasteryStatus } from '../../lib/toeicLabels';
import srsRatings from '../../content/srsRatings.json';

const ratingGuide = srsRatings;
const PREVIEW_SIZE = 12;

export const SrsReviewView: React.FC = () => {
  const { setActiveTab } = useGameStore();
  const [dueItems, setDueItems] = useState<SrsDueItem[]>([]);
  const [maxIntervalDays, setMaxIntervalDays] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const fetchDueReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await srsService.getDueReviews();
      setDueItems(response.items);
      setMaxIntervalDays(response.maxIntervalDays);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError?.message || 'Không thể tải danh sách từ vựng cần ôn tập');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDueReviews();
  }, []);

  if (isSessionActive && dueItems.length > 0) {
    return (
      <SrsFlashcardSession
        items={dueItems}
        maxIntervalDays={maxIntervalDays}
        onFinish={() => {
          setIsSessionActive(false);
          fetchDueReviews();
        }}
      />
    );
  }

  const statusCounts = dueItems.reduce<Record<string, number>>((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});
  const previewItems = dueItems.slice(0, PREVIEW_SIZE);

  return (
    <div className="w-full flex flex-col gap-8">
      <PageHeader
        title="Ôn tập từ vựng"
        description="Mỗi từ được nhắc lại đúng lúc bạn sắp quên, nên bạn chỉ cần ôn những thẻ đến hạn trong ngày."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        <div className="flex flex-col gap-6 min-w-0">
          {isLoading ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : error ? (
            <ErrorAlert title="Không thể tải dữ liệu ôn tập" message={error} onRetry={fetchDueReviews} />
          ) : dueItems.length === 0 ? (
            <div className="flex flex-col gap-3">
              <EmptyState
                icon={<CheckCircle className="size-6 text-success" />}
                title="Không còn từ vựng nào cần ôn hôm nay"
                description="Bạn đã ôn hết các thẻ đến hạn. Hãy học hoặc lưu thêm từ mới ở mục Nền tảng TOEIC."
                actionText="Kiểm tra lại"
                actionIcon={<ArrowsClockwise className="size-4" />}
                onAction={fetchDueReviews}
              />
              <Button variant="primary" size="md" className="self-center" onClick={() => setActiveTab('foundation')}>
                <span>Học từ mới ở Nền tảng TOEIC</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border-2 border-line bg-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="size-20 shrink-0 rounded-xl bg-brand-soft border-2 border-brand-line text-brand-ink flex flex-col items-center justify-center">
                    <span className="font-heading text-3xl leading-none font-extrabold tabular-nums">{dueItems.length}</span>
                    <span className="text-xs font-bold mt-1">thẻ</span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-ink">Thẻ đến hạn hôm nay</h2>
                    <p className="mt-1 text-sm text-ink-soft leading-relaxed">
                      Ôn hết {dueItems.length} thẻ này để không quên những từ đã học.
                    </p>
                  </div>
                </div>
                <Button size="lg" className="shrink-0" onClick={() => setIsSessionActive(true)}>
                  <span>Bắt đầu phiên ôn tập</span>
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>

              <section aria-labelledby="srs-queue" className="rounded-2xl border-2 border-line bg-surface overflow-hidden">
                <div className="px-5 py-4 border-b-2 border-line flex items-baseline justify-between gap-3">
                  <h2 id="srs-queue" className="text-sm font-extrabold text-ink">Các từ trong phiên</h2>
                  {dueItems.length > previewItems.length && (
                    <span className="text-xs font-semibold text-ink-muted tabular-nums">
                      Hiện {previewItems.length}/{dueItems.length} thẻ
                    </span>
                  )}
                </div>
                <ul className="divide-y divide-line">
                  {previewItems.map((item) => (
                    <li key={item.id} className="px-5 py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <span className="font-heading text-sm font-extrabold text-ink">{item.vocabularies.word}</span>
                        {item.vocabularies.pos && (
                          <span className="ml-2 text-xs text-ink-muted">{item.vocabularies.pos}</span>
                        )}
                        <span className="block text-xs text-ink-muted tabular-nums">
                          Đã ôn {item.repetitions} lần · khoảng cách {item.interval_days} ngày
                        </span>
                      </div>
                      <Badge variant={item.status === 'warning' ? 'danger' : 'neutral'} size="sm">
                        {formatMasteryStatus(item.status)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </div>

        <aside className="flex flex-col gap-6 min-w-0">
          {!isLoading && !error && dueItems.length > 0 && (
            <section aria-labelledby="srs-status" className="rounded-2xl border-2 border-line bg-surface p-5">
              <h2 id="srs-status" className="text-sm font-extrabold text-ink">Tình trạng ghi nhớ</h2>
              <dl className="mt-3 flex flex-col gap-2">
                {Object.entries(statusCounts).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between gap-3 text-sm">
                    <dt className="text-ink-soft">{formatMasteryStatus(status)}</dt>
                    <dd className="font-heading font-extrabold text-ink tabular-nums">{count}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section aria-labelledby="srs-guide" className="rounded-2xl border-2 border-line bg-surface p-5">
            <h2 id="srs-guide" className="text-sm font-extrabold text-ink">Bốn mức đánh giá sau khi lật thẻ</h2>
            <dl className="mt-3 flex flex-col gap-2.5">
              {ratingGuide.map((item) => (
                <div key={item.label} className="flex items-baseline gap-2.5">
                  <dt className="shrink-0 w-16 text-sm font-bold text-ink">{item.label}</dt>
                  <dd className="text-sm text-ink-soft">{item.guide}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
};
