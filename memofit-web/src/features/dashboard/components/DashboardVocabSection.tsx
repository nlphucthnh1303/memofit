import React from 'react';
import { ArrowRight, BookBookmark, ClockCounterClockwise, Cards } from '@phosphor-icons/react';
import { type LearnerDashboardData } from '../../../services/toeicService';
import { type ActiveTab } from '../../../stores/gameStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { getVocabStatusMeta } from '../../foundation/vocabStatusMeta';

interface DashboardVocabSectionProps {
  vocabStats: LearnerDashboardData['vocabStats'];
  recentActivities: LearnerDashboardData['recentActivities'];
  savedNotebookCount: number;
  enabledMenus: string[];
  onNavigate: (tab: ActiveTab) => void;
}

const formatShortTimestamp = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

export const DashboardVocabSection: React.FC<DashboardVocabSectionProps> = ({
  vocabStats,
  recentActivities,
  savedNotebookCount,
  enabledMenus,
  onNavigate
}) => {
  const total = Math.max(1, vocabStats.total);
  const masteredPct = Math.round((vocabStats.mastered / total) * 100);
  const learningPct = Math.round((vocabStats.learning / total) * 100);
  const warningPct = Math.round((vocabStats.warning / total) * 100);

  const canSrs = enabledMenus.includes('srs');
  const canFoundation = enabledMenus.includes('foundation');
  const canNotebook = enabledMenus.includes('notebook');

  return (
    <section aria-labelledby="vocab-health-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="flex flex-col justify-between">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle id="vocab-health-heading" className="text-sm flex items-center gap-2">
              <Cards className="size-4 text-brand" />
              <span>Sức khỏe ghi nhớ từ vựng (SM-2)</span>
            </CardTitle>
            {vocabStats.dueReview > 0 && (
              <Badge variant="accent" size="sm">
                {vocabStats.dueReview} từ đến hạn ôn
              </Badge>
            )}
          </div>
          <CardDescription className="tabular-nums">
            Đã tiếp cận {vocabStats.tracked} / {vocabStats.total} từ vựng nền tảng TOEIC
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="h-3 w-full rounded-full bg-sunken overflow-hidden flex">
            {vocabStats.mastered > 0 && (
              <div className="bg-success h-full" style={{ width: `${masteredPct}%` }} title={`Đã thuộc: ${vocabStats.mastered}`} />
            )}
            {vocabStats.learning > 0 && (
              <div className="bg-brand h-full" style={{ width: `${learningPct}%` }} title={`Đang học: ${vocabStats.learning}`} />
            )}
            {vocabStats.warning > 0 && (
              <div className="bg-danger h-full" style={{ width: `${warningPct}%` }} title={`Cần ôn lại: ${vocabStats.warning}`} />
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-xl bg-sunken border border-line px-3 py-2">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2 rounded-full bg-success inline-block" />
                <span>Đã thuộc</span>
              </div>
              <p className="font-heading text-base font-extrabold text-ink m-0 mt-0.5 tabular-nums">
                {vocabStats.mastered}
              </p>
            </div>
            <div className="rounded-xl bg-sunken border border-line px-3 py-2">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2 rounded-full bg-brand inline-block" />
                <span>Đang học</span>
              </div>
              <p className="font-heading text-base font-extrabold text-ink m-0 mt-0.5 tabular-nums">
                {vocabStats.learning}
              </p>
            </div>
            <div className="rounded-xl bg-sunken border border-line px-3 py-2">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2 rounded-full bg-danger inline-block" />
                <span>Cần ôn lại</span>
              </div>
              <p className="font-heading text-base font-extrabold text-ink m-0 mt-0.5 tabular-nums">
                {vocabStats.warning}
              </p>
            </div>
            <div className="rounded-xl bg-sunken border border-line px-3 py-2">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2 rounded-full bg-ink-muted/40 inline-block" />
                <span>Chưa học</span>
              </div>
              <p className="font-heading text-base font-extrabold text-ink m-0 mt-0.5 tabular-nums">
                {vocabStats.unseen}
              </p>
            </div>
          </div>

          {vocabStats.recentWords.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-ink-muted">Từ vựng mới ôn gần đây</span>
              <div className="flex flex-col gap-1.5">
                {vocabStats.recentWords.slice(0, 4).map((item) => {
                  const statusMeta = getVocabStatusMeta({
                    status: item.status,
                    repetitions: item.repetitions
                  });
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-bold text-ink">{item.word}</span>
                        <span className="text-ink-muted"> · {item.meaning}</span>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          statusMeta.variant === 'success'
                            ? 'text-success-ink'
                            : statusMeta.variant === 'danger'
                              ? 'text-danger-ink'
                              : statusMeta.variant === 'accent'
                                ? 'text-brand-ink'
                                : 'text-ink-muted'
                        }`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {canSrs && vocabStats.dueReview > 0 && (
              <Button size="sm" variant="primary" onClick={() => onNavigate('srs')}>
                <span>Ôn {vocabStats.dueReview} từ đến hạn</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
            {canFoundation && (
              <Button size="sm" variant="secondary" onClick={() => onNavigate('foundation')}>
                <span>Học từ nền tảng</span>
              </Button>
            )}
            {canNotebook && (
              <Button size="sm" variant="outline" onClick={() => onNavigate('notebook')}>
                <BookBookmark data-icon="inline-start" />
                <span>Sổ tay ({savedNotebookCount})</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="flex flex-col justify-between">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <ClockCounterClockwise className="size-4 text-brand" />
            <span>Hoạt động luyện tập gần đây</span>
          </CardTitle>
          <CardDescription>Lịch sử làm bài Nghe, Đọc, Nói, Viết mới nhất của bạn</CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {recentActivities.length === 0 ? (
            <div className="h-full min-h-40 rounded-xl border border-dashed border-line bg-sunken/50 flex flex-col items-center justify-center p-6 text-center gap-2">
              <p className="text-sm font-semibold text-ink m-0">Chưa có phiên luyện tập nào</p>
              <p className="text-xs text-ink-muted m-0">
                Hoàn thành một Part Listening/Reading hoặc nộp bài Speaking/Writing để theo dõi kết quả tại đây.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-ink truncate">{act.title}</span>
                      <span className="text-[11px] font-medium text-ink-muted shrink-0">
                        {formatShortTimestamp(act.occurredAt)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-soft m-0 mt-0.5">{act.subtitle}</p>
                  </div>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => onNavigate(act.menuKey as ActiveTab)}
                  >
                    <span>Mở</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};
