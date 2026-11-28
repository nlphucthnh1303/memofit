import React, { useEffect, useState } from 'react';
import { CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';
import { srsService, type SrsDueItem } from '../../services/srsService';
import { type ApiError } from '../../services/apiClient';
import { SrsFlashcardSession } from './SrsFlashcardSession';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/button';

const ratingGuide = [
  { label: 'Học lại', text: 'Chưa nhớ được nghĩa của từ' },
  { label: 'Khó', text: 'Nhớ ra nhưng phải nghĩ rất lâu' },
  { label: 'Tốt', text: 'Nhớ đúng sau một chút suy nghĩ' },
  { label: 'Dễ', text: 'Nhớ ngay, không cần suy nghĩ' }
];

export const SrsReviewView: React.FC = () => {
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

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Ôn tập ngắt quãng</h1>
        <p className="mt-1 text-sm text-ink-soft leading-relaxed max-w-xl">
          Thuật toán SM-2 nhắc bạn ôn lại mỗi từ vào đúng thời điểm sắp quên để giữ từ vựng trong trí nhớ dài hạn.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : error ? (
        <ErrorAlert title="Không thể tải dữ liệu ôn tập" message={error} onRetry={fetchDueReviews} />
      ) : dueItems.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-6 h-6 text-success" strokeWidth={2} />}
          title="Không còn từ vựng nào cần ôn hôm nay"
          description="Bạn đã ôn hết các thẻ đến hạn. Hãy học thêm từ mới hoặc chuyển sang Studio Viết Đoạn Văn."
          actionText="Làm mới kiểm tra"
          actionIcon={<RefreshCw className="w-4 h-4" strokeWidth={2} />}
          onAction={fetchDueReviews}
        />
      ) : (
        <div className="rounded-xl border border-line bg-surface overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-20 h-20 shrink-0 rounded-xl bg-brand-soft border border-brand-line text-brand-ink flex flex-col items-center justify-center">
                <span className="text-3xl leading-none font-semibold tabular-nums">{dueItems.length}</span>
                <span className="text-xs font-medium mt-1">thẻ</span>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-ink">Thẻ đến hạn hôm nay</h2>
                <p className="mt-1 text-sm text-ink-soft leading-relaxed">
                  {dueItems.length} từ vựng cần củng cố. Hoàn thành phiên ôn để giữ nhịp ghi nhớ liên tục.
                </p>
              </div>
            </div>
            <Button size="lg" className="shrink-0" onClick={() => setIsSessionActive(true)}>
              <span>Bắt đầu phiên ôn tập ({dueItems.length} thẻ)</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Button>
          </div>
        </div>
      )}

      <section aria-labelledby="srs-guide" className="rounded-xl border border-line bg-sunken/50 p-5">
        <h2 id="srs-guide" className="text-sm font-semibold text-ink">Bốn mức đánh giá sau khi lật thẻ</h2>
        <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
          {ratingGuide.map((item) => (
            <div key={item.label} className="flex items-baseline gap-2.5">
              <dt className="shrink-0 w-16 text-sm font-semibold text-ink">{item.label}</dt>
              <dd className="text-sm text-ink-soft">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
