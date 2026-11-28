import React, { useCallback, useEffect, useState } from 'react';
import { Sparkles, AlertTriangle, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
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
      setLoadError(apiError?.message || 'Không thể tải dữ liệu lộ trình thích ứng');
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
      showToast(`Đã tạo ${res.items.length} câu luyện tập nhắm đúng lỗi sai của bạn`, 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể sinh bài tập cá nhân hóa', 'error');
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
      showToast('Đã đánh dấu khắc phục lỗi sai', 'success');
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
    return <ErrorAlert title="Lỗi tải Adaptive Loop" message={loadError} onRetry={loadOverview} />;
  }

  return (
    <div className="flex flex-col gap-6" data-testid="adaptive-view">
      <div className="rounded-2xl border-2 border-accent-edge/40 bg-accent text-on-accent p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="outline" size="sm" className="mb-2 bg-surface">
            ERROR-DRIVEN ADAPTIVE LOOP & DAILY MIX
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-black tracking-tight">
            Mục tiêu hôm nay & Luyện lại điểm yếu
          </h1>
          <p className="mt-1 text-sm opacity-90 max-w-2xl">
            Hệ thống tổng hợp lỗi ngữ pháp, lỗi nghe chép chính tả và các từ vựng hay quên để tạo bài tập cá nhân hóa thay vì học lan man.
          </p>
        </div>

        <Button variant="primary" size="lg" isLoading={isGenerating} onClick={handleGenerateDrill}>
          <Sparkles data-icon="inline-start" />
          <span>{isGenerating ? 'AI đang tạo đề...' : 'AI Sinh bài sửa lỗi sai'}</span>
        </Button>
      </div>

      {overview && overview.dailyMix.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-extrabold text-ink">Mục tiêu hôm nay (Daily Mix)</h2>
            <Button variant="ghost" size="xs" onClick={loadOverview}>
              <RefreshCw data-icon="inline-start" />
              <span>Làm mới</span>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {overview.dailyMix.map((mix, idx) => (
              <Card key={idx} className="justify-between">
                <CardHeader className="pb-2">
                  <Badge variant="brand" size="sm">{mix.label}</Badge>
                  <CardTitle className="mt-1 text-sm">{mix.title}</CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">{mix.subtitle}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" size="sm" fullWidth onClick={() => setActiveTab(mix.tab)}>
                    <span>Vào luyện ngay</span>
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
            Bài luyện tập AI cá nhân hóa theo lỗi sai của bạn
          </h2>
          {drillQuestions.map((q, idx) => {
            const chosen = drillAnswers[idx];
            const isCorrect = chosen === q.correct_answer;
            return (
              <Card key={idx}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="brand" size="sm">{q.toeic_part}</Badge>
                    <span className="text-xs font-bold text-ink-muted">{q.grammar_point}</span>
                  </div>
                  <CardTitle className="mt-1 text-base">{q.question_text}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => (
                      <Button
                        key={opt}
                        variant={chosen === opt ? 'brand' : 'outline'}
                        className="justify-start h-auto py-2.5 text-left whitespace-normal"
                        onClick={() => setDrillAnswers((prev) => ({ ...prev, [idx]: opt }))}
                      >
                        {opt}
                      </Button>
                    ))}
                  </div>
                  {chosen && (
                    <div
                      className={cn(
                        'rounded-xl border-2 p-3 text-xs',
                        isCorrect
                          ? 'border-success-line bg-success-soft text-success-ink'
                          : 'border-danger-line bg-danger-soft text-danger-ink'
                      )}
                    >
                      <div className="font-extrabold">
                        {isCorrect ? 'Chính xác!' : `Chưa đúng — Đáp án: ${q.correct_answer}`}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-danger" />
              <span>Nhật ký lỗi sai gần đây ({overview?.unresolvedErrorCount || 0})</span>
            </CardTitle>
            <CardDescription>Các lỗi ngữ pháp, từ vựng và chép chính tả hệ thống đã ghi nhận.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {!overview || overview.errorLogs.length === 0 ? (
              <div className="rounded-xl bg-sunken p-4 text-sm text-ink-muted flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success" />
                <span>Chưa có lỗi sai tồn đọng. Tuyệt vời!</span>
              </div>
            ) : (
              overview.errorLogs.map((log) => (
                <div key={log.id} className="rounded-xl border-2 border-line bg-sunken p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="danger" size="sm">{log.skill} {log.toeic_part || ''}</Badge>
                      <Badge variant="outline" size="sm">Lặp {log.occurrence_count} lần</Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold text-ink">{log.error_pattern}</p>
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
            <CardDescription>Cần củng cố qua SM-2 hoặc đưa vào bài viết.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {!overview || overview.weakVocabularies.length === 0 ? (
              <p className="text-sm text-ink-muted">Chưa có từ vựng nào ở trạng thái cảnh báo.</p>
            ) : (
              overview.weakVocabularies.map((item) => (
                <div key={item.progressId} className="rounded-xl border-2 border-line bg-sunken p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-heading font-extrabold text-sm text-ink">{item.vocabulary.word}</div>
                    <div className="text-xs text-ink-muted">{item.vocabulary.meaning}</div>
                  </div>
                  <Badge variant={item.status === 'warning' ? 'danger' : 'accent'} size="sm">
                    {item.status}
                  </Badge>
                </div>
              ))
            )}
            <Button variant="brand" size="sm" className="mt-2" onClick={() => setActiveTab('srs')}>
              Ôn tập ngay ở SM-2
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
