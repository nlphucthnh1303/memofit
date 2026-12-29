import React from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  Eye,
  ListChecks,
  Trophy,
  XCircle
} from '@phosphor-icons/react';
import { type ExamResultData } from '../../services/examService';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { findCefrLevel } from '../../constants/cefrLevels';
import { formatPartLabel } from '../../lib/toeicLabels';
import { formatDurationSpent } from './examHelpers';

interface ExamResultViewProps {
  result: ExamResultData;
  onReviewAnswers?: () => void;
  onRetryExam?: () => void;
  onBackToList: () => void;
  onExploreRoadmap: (band: string) => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  result,
  onReviewAnswers,
  onRetryExam,
  onBackToList,
  onExploreRoadmap
}) => {
  const level = findCefrLevel(result.cefr_level);
  const wrongOrSkippedCount = Math.max(0, result.total_questions - result.correct_count);
  const hasReviewItems = Array.isArray(result.review_items) && result.review_items.length > 0;
  const partBreakdown = Array.isArray(result.part_breakdown) ? result.part_breakdown : [];

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-5 py-2" data-testid="exam-result-view">
      <Button variant="ghost" size="sm" className="self-start -ml-2" onClick={onBackToList}>
        <ArrowLeft data-icon="inline-start" />
        <span>Danh sách đề thi</span>
      </Button>

      <Card>
        <CardContent className="p-6 sm:p-8 flex flex-col items-center text-center gap-6">
          <div className="w-24 h-24 rounded-2xl bg-brand-soft text-brand-ink flex flex-col items-center justify-center">
            <Trophy className="size-6 mb-1" weight="duotone" />
            <span className="font-heading text-2xl leading-none font-extrabold">{result.cefr_level}</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            {result.exam_title && (
              <p className="text-xs font-bold text-ink-muted m-0">{result.exam_title}</p>
            )}
            <h1 className="text-2xl font-extrabold tracking-tight text-ink leading-tight m-0">
              Trình độ của bạn: {result.cefr_level}
            </h1>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {level && <span className="text-sm font-medium text-ink-soft">{level.descriptor}</span>}
              {result.estimated_toeic !== undefined && (
                <Badge variant="brand" size="md">
                  Ước lượng ~{result.estimated_toeic} TOEIC
                </Badge>
              )}
              {result.time_spent_seconds !== undefined && result.time_spent_seconds !== null && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted tabular-nums">
                  <Clock className="size-3.5" />
                  <span>{formatDurationSpent(result.time_spent_seconds)}</span>
                </span>
              )}
            </div>
          </div>

          <div
            data-testid="exam-accuracy"
            className="w-full rounded-2xl border-2 border-line bg-sunken p-4 flex flex-col gap-2 text-left"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="block text-xs font-bold text-ink-muted">Độ chính xác</span>
                <span className="block mt-0.5 text-sm text-ink-soft tabular-nums">
                  {result.correct_count}/{result.total_questions} câu trả lời đúng
                </span>
              </div>
              <span
                data-testid="exam-accuracy-value"
                className="font-heading text-3xl leading-none font-extrabold text-brand-ink tabular-nums"
              >
                {result.score_percent}%
              </span>
            </div>
            <ProgressBar value={result.score_percent} size="md" tone="primary" label="Độ chính xác bài thi" />
          </div>

          <div className="grid grid-cols-3 gap-3 w-full">
            <div className="rounded-2xl bg-success-soft p-3.5 flex flex-col items-center gap-1">
              <CheckCircle className="size-5 text-success-ink" weight="fill" />
              <span className="font-heading text-xl font-extrabold text-success-ink tabular-nums">
                {result.correct_count}
              </span>
              <span className="text-xs font-bold text-success-ink">Câu đúng</span>
            </div>
            <div className="rounded-2xl bg-danger-soft p-3.5 flex flex-col items-center gap-1">
              <XCircle className="size-5 text-danger-ink" weight="fill" />
              <span className="font-heading text-xl font-extrabold text-danger-ink tabular-nums">
                {wrongOrSkippedCount}
              </span>
              <span className="text-xs font-bold text-danger-ink">Chưa đúng</span>
            </div>
            <div className="rounded-2xl bg-sunken p-3.5 flex flex-col items-center gap-1">
              <ListChecks className="size-5 text-ink-soft" />
              <span className="font-heading text-xl font-extrabold text-ink tabular-nums">
                {result.total_questions}
              </span>
              <span className="text-xs font-bold text-ink-muted">Tổng số câu</span>
            </div>
          </div>

          {partBreakdown.length > 0 && (
            <div className="w-full rounded-2xl border-2 border-line bg-surface p-4 text-left flex flex-col gap-3">
              <h2 className="font-heading text-sm font-extrabold text-ink m-0">Kết quả theo từng phần</h2>
              <div className="flex flex-col gap-2.5">
                {partBreakdown.map((entry) => (
                  <div key={entry.part} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                      <span className="text-ink">
                        {entry.part === 'GENERAL' ? 'Tổng quan' : formatPartLabel(entry.part) || entry.part}
                      </span>
                      <span className="text-ink-soft">
                        {entry.correct}/{entry.total} câu ({entry.percent}%)
                      </span>
                    </div>
                    <ProgressBar value={entry.percent} size="sm" label={entry.part} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full pt-1">
            {hasReviewItems && onReviewAnswers && (
              <Button
                variant="brand"
                size="lg"
                className="flex-1"
                onClick={onReviewAnswers}
                data-testid="exam-review-button"
              >
                <Eye data-icon="inline-start" />
                <span>Xem đáp án & giải thích</span>
              </Button>
            )}
            {onRetryExam && (
              <Button variant="outline" size="lg" onClick={onRetryExam}>
                <ArrowCounterClockwise data-icon="inline-start" />
                <span>Làm lại</span>
              </Button>
            )}
          </div>

          <Button size="md" variant="ghost" onClick={() => onExploreRoadmap(result.cefr_level)}>
            <span>Luyện từ vựng và bài viết trình độ {result.cefr_level}</span>
            <ArrowRight data-icon="inline-end" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
