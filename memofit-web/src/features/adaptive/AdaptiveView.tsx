import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle, ArrowsClockwise } from '@phosphor-icons/react';
import {
  toeicService,
  type AdaptiveOverview,
  type AdaptiveGeneratedQuestion
} from '../../services/toeicService';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';
import { PageHeader } from '../../components/layout/PageHeader';
import { formatMasteryStatus, formatPartLabel, formatSkillPart } from '../../lib/toeicLabels';

export const AdaptiveView: React.FC = () => {
  const { setActiveTab, setAiCreditsRemaining } = useGameStore();
  const { showToast } = useToast();

  const [overview, setOverview] = useState<AdaptiveOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [drillQuestions, setDrillQuestions] = useState<AdaptiveGeneratedQuestion[]>([]);
  const [drillAnswers, setDrillAnswers] = useState<Record<number, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await toeicService.getAdaptiveOverview();
      setOverview(data);
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải mục tiêu và nhật ký lỗi sai');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleGenerateDrill = async () => {
    setIsGenerating(true);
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
      setIsGenerating(false);
    }
  };

  const handleResolveError = async (logId: number) => {
    try {
      await toeicService.resolveErrorLog(logId);
      setOverview((prev) =>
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

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (loadError) {
    return <ErrorAlert title="Không tải được dữ liệu" message={loadError} onRetry={loadOverview} />;
  }

  return (
    <div className="flex flex-col gap-8" data-testid="adaptive-view">
      <PageHeader
        title="Mục tiêu hôm nay & luyện lại điểm yếu"
        description="Tổng hợp lỗi ngữ pháp, lỗi nghe chép và từ vựng hay quên của bạn, rồi tạo bài luyện đúng vào những chỗ đó."
        actions={
          <Button variant="primary" isLoading={isGenerating} onClick={handleGenerateDrill}>
            {isGenerating ? 'Đang tạo bài…' : 'Tạo bài luyện theo lỗi sai'}
          </Button>
        }
      />

      {overview && overview.dailyMix.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-extrabold text-ink">Gợi ý luyện hôm nay</h2>
            <Button variant="ghost" size="xs" onClick={loadOverview}>
              <ArrowsClockwise data-icon="inline-start" />
              <span>Làm mới</span>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {overview.dailyMix.map((mix, idx) => (
              <Card key={idx} className="justify-between">
                <CardHeader className="pb-2">
                  <Badge variant="brand" size="sm">{formatPartLabel(mix.label)}</Badge>
                  <CardTitle className="mt-1 text-sm">{mix.title}</CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">{mix.subtitle}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" size="sm" fullWidth onClick={() => setActiveTab(mix.tab)}>
                    <span>Vào luyện</span>
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {drillQuestions.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-heading text-lg font-extrabold text-ink">
            Bài luyện theo lỗi sai của bạn
          </h2>
          {drillQuestions.map((q, idx) => {
            const chosen = drillAnswers[idx];
            const isCorrect = chosen === q.correct_answer;
            return (
              <Card key={idx}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="brand" size="sm">{formatPartLabel(q.toeic_part)}</Badge>
                    <span className="text-xs font-bold text-ink-muted">{q.grammar_point}</span>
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
                      <p className="mt-1">{q.explanation}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Nhật ký lỗi sai gần đây ({overview?.unresolvedErrorCount || 0})</CardTitle>
            <CardDescription>Lỗi ngữ pháp, từ vựng và chép chính tả bạn chưa khắc phục.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {!overview || overview.errorLogs.length === 0 ? (
              <div className="rounded-xl bg-sunken p-4 text-sm text-ink-muted flex items-center gap-2">
                <CheckCircle className="size-4 text-success" />
                <span>Bạn không còn lỗi sai nào cần khắc phục.</span>
              </div>
            ) : (
              overview.errorLogs.map((log) => (
                <div key={log.id} className="rounded-xl border border-line bg-sunken p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="danger" size="sm">{formatSkillPart(log.skill, log.toeic_part)}</Badge>
                      <Badge variant="outline" size="sm" className="tabular-nums">Lặp {log.occurrence_count} lần</Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold text-ink">{formatPartLabel(log.error_pattern)}</p>
                  </div>
                  <Button size="xs" variant="outline" onClick={() => handleResolveError(log.id)}>
                    Đã nắm vững
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Từ vựng hay quên ({overview?.weakVocabularies.length || 0})</CardTitle>
            <CardDescription>Nên ôn lại hoặc dùng trong bài viết.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {!overview || overview.weakVocabularies.length === 0 ? (
              <p className="text-sm text-ink-muted">Chưa có từ vựng nào cần ôn lại.</p>
            ) : (
              overview.weakVocabularies.map((item) => (
                <div key={item.progressId} className="rounded-xl border border-line bg-sunken p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-heading font-extrabold text-sm text-ink">{item.vocabulary.word}</div>
                    <div className="text-xs text-ink-muted">{item.vocabulary.meaning}</div>
                  </div>
                  <Badge variant={item.status === 'warning' ? 'danger' : 'accent'} size="sm">
                    {formatMasteryStatus(item.status)}
                  </Badge>
                </div>
              ))
            )}
            <Button variant="brand" size="sm" className="mt-2" onClick={() => setActiveTab('srs')}>
              Ôn tập ngay
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
