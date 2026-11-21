import React, { useEffect, useState } from 'react';
import { CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';
import { srsService, type SrsDueItem } from '../../services/srsService';
import { type ApiError } from '../../services/apiClient';
import { SrsFlashcardSession } from './SrsFlashcardSession';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/Button';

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
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-ink">Ôn tập ngắt quãng</h1>
        <p className="mt-1.5 text-[15px] text-ink-soft leading-relaxed max-w-lg">
          Thuật toán SM-2 nhắc bạn ôn lại mỗi từ vào đúng lúc bạn sắp quên nó.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : error ? (
        <ErrorAlert title="Không thể tải dữ liệu ôn tập" message={error} onRetry={fetchDueReviews} />
      ) : dueItems.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-8 h-8 text-success" strokeWidth={2.25} />}
          title="Không còn từ vựng nào cần ôn hôm nay"
          description="Bạn đã ôn hết các thẻ đến hạn. Hãy tiếp tục học bài mới trên lộ trình nhé."
          actionText="Làm mới kiểm tra"
          actionIcon={<RefreshCw className="w-4 h-4" strokeWidth={2.5} />}
          onAction={fetchDueReviews}
        />
      ) : (
        <div className="rounded-2xl border-2 border-line overflow-hidden">
          <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
            <div className="w-28 h-28 shrink-0 rounded-3xl bg-brand text-on-brand border-b-[6px] border-brand-edge flex flex-col items-center justify-center">
              <span className="text-[44px] leading-none font-extrabold">{dueItems.length}</span>
              <span className="text-sm font-semibold opacity-85 mt-1">thẻ</span>
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-ink">Thẻ đến hạn hôm nay</h2>
              <p className="mt-1 text-[15px] text-ink-soft leading-relaxed">
                {dueItems.length} từ vựng cần củng cố. Vài phút ôn lại bây giờ giúp bạn giữ chúng trong trí nhớ dài hạn.
              </p>
            </div>
          </div>
          <div className="px-5 sm:px-7 pb-5 sm:pb-7">
            <Button size="lg" fullWidth onClick={() => setIsSessionActive(true)}>
              <span>Bắt đầu phiên ôn tập ({dueItems.length} thẻ)</span>
              <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
            </Button>
          </div>
        </div>
      )}

      <section aria-labelledby="srs-guide" className="rounded-2xl bg-sunken p-5 sm:p-6">
        <h2 id="srs-guide" className="text-base font-bold text-ink">Bốn mức đánh giá sau khi lật thẻ</h2>
        <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          {ratingGuide.map((item) => (
            <div key={item.label} className="flex items-baseline gap-2.5">
              <dt className="shrink-0 w-16 text-[15px] font-bold text-ink">{item.label}</dt>
              <dd className="text-[15px] text-ink-soft">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
