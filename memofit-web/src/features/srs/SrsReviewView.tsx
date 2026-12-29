import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle, ArrowRight, ArrowsClockwise } from '@phosphor-icons/react';
import { srsService, type SrsDueItem } from '../../services/srsService';
import {
  toeicService,
  type AdaptiveGeneratedQuestion,
  type AdaptiveOverview
} from '../../services/toeicService';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { SrsFlashcardSession } from './SrsFlashcardSession';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { PageHeader } from '../../components/layout/PageHeader';
import { cn } from 'cn';
import { formatMasteryStatus, formatPartLabel, formatSkillPart } from '../../lib/toeicLabels';
import srsRatings from '../../content/srsRatings.json';

const ratingGuide = srsRatings;
const PREVIEW_SIZE = 12;

export const SrsReviewView: React.FC = () => {
  const { setActiveTab, setAiCreditsRemaining } = useGameStore();
  const { showToast } = useToast();

  const [dueItems, setDueItems] = useState<SrsDueItem[]>([]);
  const [maxIntervalDays, setMaxIntervalDays] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const [adaptiveOverview, setAdaptiveOverview] = useState<AdaptiveOverview | null>(null);
  const [adaptiveLoading, setAdaptiveLoading] = useState(true);
  const [adaptiveError, setAdaptiveError] = useState<string | null>(null);
  const [drillQuestions, setDrillQuestions] = useState<AdaptiveGeneratedQuestion[]>([]);
  const [drillAnswers, setDrillAnswers] = useState<Record<number, string>>({});
  const [isGeneratingDrill, setIsGeneratingDrill] = useState(false);

  const fetchDueReviews = useCallback(async () => {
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
  }, []);

  const loadAdaptiveOverview = useCallback(async () => {
    setAdaptiveLoading(true);
    setAdaptiveError(null);
    try {
      const data = await toeicService.getAdaptiveOverview();
      setAdaptiveOverview(data);
    } catch (err) {
      const apiError = err as ApiError;
      setAdaptiveError(apiError?.message || 'Không thể tải nhật ký lỗi sai');
    } finally {
      setAdaptiveLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDueReviews();
    loadAdaptiveOverview();
  }, [fetchDueReviews, loadAdaptiveOverview]);

  const handleGenerateDrill = async () => {
    setIsGeneratingDrill(true);
    try {
      const res = await toeicService.generateAdaptiveDrill(4);
      setDrillQuestions(res.items);
      setDrillAnswers({});
      setAiCreditsRemaining(res.aiCreditsRemaining);
      showToast(`Đã tạo ${res.items.length} câu luyện tập theo lỗi sai của bạn`, 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể tạo bài luyện tập', 'error');
    } finally {
      setIsGeneratingDrill(false);
    }
  };

  const handleResolveError = async (logId: number) => {
    try {
      await toeicService.resolveErrorLog(logId);
      setAdaptiveOverview((prev) =>
        prev
          ? {
              ...prev,
              unresolvedErrorCount: Math.max(0, prev.unresolvedErrorCount - 1),
              errorLogs: prev.errorLogs.filter((e) => e.id !== logId)
            }
          : prev
      );
      showToast('Đã đánh dấu là đã nắm vững', 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể cập nhật trạng thái lỗi', 'error');
    }
  };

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
    <div className="w-full flex flex-col gap-10" data-testid="srs-review-view">
      <div className="flex flex-col gap-8">
        <PageHeader
          title="Ôn tập từ vựng"
          description="Nhắc lại các từ vựng đến hạn theo phương pháp ngắt quãng và theo dõi các lỗi sai cần khắc phục."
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
                    <div className="size-20 shrink-0 rounded-xl bg-brand-soft text-brand-ink flex flex-col items-center justify-center">
                      <span className="font-heading text-3xl leading-none font-extrabold tabular-nums">
                        {dueItems.length}
                      </span>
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

      <section aria-labelledby="srs-errors-heading" className="pt-8 border-t-2 border-line flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <h2 id="srs-errors-heading" className="font-heading text-xl font-extrabold text-ink m-0">
              Lỗi sai cần khắc phục
            </h2>
            <p className="mt-1 text-sm text-ink-soft m-0">
              Tổng hợp lỗi ngữ pháp, lỗi nghe đọc gần đây và tạo bài luyện trực tiếp theo lỗi sai của bạn.
            </p>
          </div>
          <Button variant="primary" isLoading={isGeneratingDrill} onClick={handleGenerateDrill}>
            {isGeneratingDrill ? 'Đang tạo bài…' : 'Tạo bài luyện theo lỗi sai'}
          </Button>
        </div>

        {drillQuestions.length > 0 && (
          <div className="flex flex-col gap-4">
            <h3 className="font-heading text-base font-extrabold text-ink m-0">
              Bài luyện theo lỗi sai của bạn
            </h3>
            {drillQuestions.map((q, idx) => {
              const chosen = drillAnswers[idx];
              const isCorrect = chosen === q.correct_answer;
              return (
                <Card key={idx}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-brand-ink">{formatPartLabel(q.toeic_part)}</span>
                      <span className="text-xs font-semibold text-ink-muted">{q.grammar_point}</span>
                    </div>
                    <CardTitle className="mt-1 text-base">{q.question_text}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => (
                        <Button
                          key={opt}
                          variant={chosen === opt ? 'soft' : 'outline'}
                          className="justify-start h-auto py-2.5 text-left whitespace-normal font-sans font-semibold tracking-normal"
                          onClick={() => setDrillAnswers((prev) => ({ ...prev, [idx]: opt }))}
                        >
                          {opt}
                        </Button>
                      ))}
                    </div>
                    {chosen && (
                      <div
                        className={cn(
                          'rounded-xl border p-3 text-xs',
                          isCorrect
                            ? 'border-success-line bg-success-soft text-success-ink'
                            : 'border-danger-line bg-danger-soft text-danger-ink'
                        )}
                      >
                        <div className="font-extrabold">
                          {isCorrect ? 'Chính xác!' : `Chưa đúng. Đáp án: ${q.correct_answer}`}
                        </div>
                        <p className="mt-1 m-0">{q.explanation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {adaptiveLoading ? (
          <Skeleton className="h-44 w-full rounded-2xl" />
        ) : adaptiveError ? (
          <ErrorAlert title="Không tải được nhật ký lỗi sai" message={adaptiveError} onRetry={loadAdaptiveOverview} />
        ) : (
          <Card>
            <CardHeader>
              <h3 className="font-heading text-base font-extrabold text-ink m-0">
                Nhật ký lỗi sai gần đây ({adaptiveOverview?.unresolvedErrorCount || 0})
              </h3>
              <CardDescription>Lỗi ngữ pháp, từ vựng và chép chính tả bạn chưa khắc phục.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              {!adaptiveOverview || adaptiveOverview.errorLogs.length === 0 ? (
                <div className="rounded-xl bg-sunken p-4 text-sm text-ink-muted flex items-center gap-2">
                  <CheckCircle className="size-4 text-success" />
                  <span>Bạn không còn lỗi sai nào cần khắc phục.</span>
                </div>
              ) : (
                adaptiveOverview.errorLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl bg-sunken p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="danger" size="sm">{formatSkillPart(log.skill, log.toeic_part)}</Badge>
                        <span className="text-xs font-medium text-ink-muted tabular-nums">
                          Lặp {log.occurrence_count} lần
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-ink m-0">{formatPartLabel(log.error_pattern)}</p>
                    </div>
                    <Button size="xs" variant="outline" onClick={() => handleResolveError(log.id)}>
                      Đã nắm vững
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
};
