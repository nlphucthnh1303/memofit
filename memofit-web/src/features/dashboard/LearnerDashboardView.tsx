import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Books, CheckCircle, Fire, Target } from '@phosphor-icons/react';
import { toeicService, type LearnerDashboardData } from '../../services/toeicService';
import { useGameStore, type ActiveTab } from '../../stores/gameStore';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { type ApiError } from '../../services/apiClient';
import { formatPartLabel } from '../../lib/toeicLabels';
import { DashboardActivitySection } from './components/DashboardActivitySection';
import { DashboardVocabSection } from './components/DashboardVocabSection';

export const LearnerDashboardView: React.FC = () => {
  const { setActiveTab } = useGameStore();
  const [data, setData] = useState<LearnerDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await toeicService.getDashboard();
      setData(res);
    } catch (err) {
      setError((err as ApiError)?.message || 'Không thể tải tổng quan tiến độ');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-24 rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorAlert title="Không tải được dashboard" message={error || 'Dữ liệu trống'} onRetry={loadDashboard} />;
  }

  const { summary, vocabStats, weeklyActivity, heatmapDays, recentActivities } = data;
  const wordGoalPct = Math.min(100, Math.round((summary.todayWords / Math.max(1, data.goal.dailyWordsTarget)) * 100));
  const minuteGoalPct = Math.min(100, Math.round((summary.todayMinutes / Math.max(1, data.goal.dailyTargetMinutes)) * 100));
  const todayGoalPct = Math.round((wordGoalPct + minuteGoalPct) / 2);

  const aiSummaryText = [
    summary.avgSpeakingScore !== null ? `Nói ${summary.avgSpeakingScore}/100` : null,
    summary.avgWritingScore !== null ? `Viết ${summary.avgWritingScore}/100` : null
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex flex-col gap-8" data-testid="learner-dashboard-view">
      <PageHeader
        title="Tổng quan tiến độ"
        description={`Mục tiêu ${data.goal.targetBand} · ${data.goal.dailyWordsTarget} từ/ngày · ${data.goal.dailyTargetMinutes} phút/ngày · ${
          data.goal.skillTrack === 'TWO_SKILLS' ? 'Hệ 2 kỹ năng' : 'Hệ 4 kỹ năng'
        }`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {data.accessContext.enabledMenus.includes('srs') && summary.dueSrsCount > 0 && (
              <Button size="sm" variant="primary" onClick={() => setActiveTab('srs')}>
                <span>Ôn {summary.dueSrsCount} từ đến hạn</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => setActiveTab('adaptive')}>
              <span>Mục tiêu & Lỗi sai</span>
            </Button>
          </div>
        }
      />

      <section aria-label="Chỉ số học tập tổng hợp" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3" data-testid="dashboard-kpi-grid">
        <Card size="sm">
          <CardContent className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">Chuỗi ngày học</span>
              <span className="size-7 rounded-lg bg-accent-soft text-accent-ink flex items-center justify-center">
                <Fire className="size-3.5" weight="fill" />
              </span>
            </div>
            <div className="font-heading text-xl font-black text-ink tabular-nums">
              {summary.currentStreak} ngày
            </div>
            <p className="text-xs text-ink-muted m-0 tabular-nums">
              Kỷ lục {summary.longestStreak} ngày · {summary.totalActiveDays} ngày đã học
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardContent className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">Mục tiêu hôm nay</span>
              <span className="size-7 rounded-lg bg-brand-soft text-brand-ink flex items-center justify-center">
                <Target className="size-3.5" weight="bold" />
              </span>
            </div>
            <div className="font-heading text-xl font-black text-ink tabular-nums">
              {summary.todayWords}/{data.goal.dailyWordsTarget} từ
            </div>
            <ProgressBar value={todayGoalPct} label="Tiến độ mục tiêu hôm nay" />
            <p className="text-xs text-ink-muted m-0 tabular-nums">
              Thời gian: {summary.todayMinutes}/{data.goal.dailyTargetMinutes} phút
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardContent className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">Từ vựng nền tảng</span>
              <span className="size-7 rounded-lg bg-success-soft text-success-ink flex items-center justify-center">
                <Books className="size-3.5" weight="bold" />
              </span>
            </div>
            <div className="font-heading text-xl font-black text-ink tabular-nums">
              {vocabStats.tracked}/{vocabStats.total} từ
            </div>
            <p className="text-xs text-ink-muted m-0 tabular-nums">
              {vocabStats.mastered} đã thuộc · {summary.dueSrsCount} cần ôn hôm nay
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardContent className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">Độ chính xác làm đề</span>
              <span className="size-7 rounded-lg bg-brand-soft text-brand-ink flex items-center justify-center">
                <CheckCircle className="size-3.5" weight="bold" />
              </span>
            </div>
            <div className="font-heading text-xl font-black text-ink tabular-nums">
              {summary.overallAccuracy}%
            </div>
            <p className="text-xs text-ink-muted m-0 tabular-nums">
              {summary.totalCorrectAttempts}/{summary.totalPracticeAttempts} câu đúng
              {aiSummaryText ? ` · ${aiSummaryText}` : ''}
            </p>
          </CardContent>
        </Card>
      </section>

      <DashboardActivitySection
        weeklyActivity={weeklyActivity}
        heatmapDays={heatmapDays}
        totalActiveDays={summary.totalActiveDays}
        totalStudyMinutes={summary.totalStudyMinutes}
      />

      <DashboardVocabSection
        vocabStats={vocabStats}
        recentActivities={recentActivities}
        savedNotebookCount={summary.savedNotebookCount}
        enabledMenus={data.accessContext.enabledMenus}
        onNavigate={(tab) => setActiveTab(tab)}
      />

      <section aria-labelledby="progress-heading" className="flex flex-col gap-3">
        <h2 id="progress-heading" className="text-base font-extrabold text-ink m-0">
          Tiến độ theo từng mảng kỹ năng
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.skillProgress.map((item) => (
            <Card key={item.skill} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm">{item.label}</CardTitle>
                  <div className="flex items-center gap-1.5">
                    {item.accuracyRate !== null && item.accuracyRate !== undefined && (
                      <Badge variant="success" size="sm">
                        Đúng {item.accuracyRate}%
                      </Badge>
                    )}
                    {item.aiAvgScore !== null && item.aiAvgScore !== undefined && (
                      <Badge variant="brand" size="sm">
                        AI {item.aiAvgScore}/100
                      </Badge>
                    )}
                    <Badge variant="neutral" size="sm">{item.completionRate}%</Badge>
                  </div>
                </div>
                <CardDescription className="tabular-nums">
                  Đã luyện {item.attempted} / {item.total} {item.skill === 'FOUNDATION' ? 'mục' : 'bài'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <ProgressBar value={item.completionRate} label={item.label} />
                <Button
                  size="sm"
                  variant="secondary"
                  className="self-start"
                  onClick={() => setActiveTab(item.menuKey as ActiveTab)}
                >
                  <span>Luyện ngay</span>
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="dailymix-heading" className="flex flex-col gap-3">
        <h2 id="dailymix-heading" className="text-base font-extrabold text-ink flex items-center gap-2 m-0">
          <Target className="w-4 h-4 text-brand" />
          <span>Daily Mix hôm nay</span>
        </h2>
        {data.dailyMix.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-sm text-ink-soft">
              Chưa có nhiệm vụ trộn hôm nay. Hãy bắt đầu một bài luyện bất kỳ để hệ thống cá nhân hóa cho bạn.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.dailyMix.map((task) => (
              <Card key={task.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={task.priority === 'HIGH' ? 'accent' : 'neutral'}>
                      {task.priority === 'HIGH' ? 'Ưu tiên' : 'Gợi ý'}
                    </Badge>
                  </div>
                  <CardTitle className="text-sm mt-2">{formatPartLabel(task.title)}</CardTitle>
                  <CardDescription>{formatPartLabel(task.reason)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setActiveTab(task.menuKey as ActiveTab)}
                  >
                    <span>Bắt đầu</span>
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
