import React from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  CheckCircle,
  Eye,
  ListChecks,
  Trophy,
  XCircle
} from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { ProgressBar } from '../ui/ProgressBar';

interface PracticeDeckResultViewProps {
  partLabel: string;
  deckTitle: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  onReview: () => void;
  onRetry: () => void;
  onBackToList: () => void;
}

export const PracticeDeckResultView: React.FC<PracticeDeckResultViewProps> = ({
  partLabel,
  deckTitle,
  totalQuestions,
  correctCount,
  wrongCount,
  onReview,
  onRetry,
  onBackToList
}) => {
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <Card className="max-w-2xl mx-auto w-full" data-testid="practice-deck-result">
      <CardContent className="p-6 sm:p-8 flex flex-col items-center text-center gap-6">
        <div className="size-20 rounded-2xl bg-brand-soft border-2 border-brand-line text-brand-ink flex flex-col items-center justify-center">
          <Trophy className="size-8" weight="duotone" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <Badge variant="brand" size="md">{partLabel}</Badge>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-ink m-0 leading-snug">
            {deckTitle}
          </h2>
          <p className="text-sm text-ink-soft m-0">
            Bạn đã hoàn thành bài luyện tập. Xem tổng kết kết quả bên dưới.
          </p>
        </div>

        <div className="w-full rounded-2xl border-2 border-line bg-sunken p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span className="text-ink-soft">Tỷ lệ chính xác</span>
            <span className="font-heading text-2xl text-brand-ink tabular-nums" data-testid="result-accuracy">
              {accuracy}%
            </span>
          </div>
          <ProgressBar value={accuracy} size="md" tone="primary" label="Tỷ lệ chính xác" />
        </div>

        <div className="grid grid-cols-3 gap-3 w-full">
          <div className="rounded-2xl border-2 border-success-line bg-success-soft p-4 flex flex-col items-center gap-1">
            <CheckCircle className="size-6 text-success-ink" weight="fill" />
            <span className="font-heading text-2xl font-extrabold text-success-ink tabular-nums" data-testid="result-correct-count">
              {correctCount}
            </span>
            <span className="text-xs font-bold text-success-ink">Câu đúng</span>
          </div>

          <div className="rounded-2xl border-2 border-danger-line bg-danger-soft p-4 flex flex-col items-center gap-1">
            <XCircle className="size-6 text-danger-ink" weight="fill" />
            <span className="font-heading text-2xl font-extrabold text-danger-ink tabular-nums" data-testid="result-wrong-count">
              {wrongCount}
            </span>
            <span className="text-xs font-bold text-danger-ink">Câu sai</span>
          </div>

          <div className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col items-center gap-1">
            <ListChecks className="size-6 text-ink-soft" />
            <span className="font-heading text-2xl font-extrabold text-ink tabular-nums" data-testid="result-total-count">
              {totalQuestions}
            </span>
            <span className="text-xs font-bold text-ink-muted">Tổng số câu</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full pt-2">
          <Button
            variant="primary"
            size="lg"
            className="flex-1"
            onClick={onReview}
            data-testid="review-deck-button"
          >
            <Eye data-icon="inline-start" />
            <span>Xem lại bài làm & giải thích</span>
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={onRetry}
            data-testid="retry-deck-button"
          >
            <ArrowCounterClockwise data-icon="inline-start" />
            <span>Làm lại</span>
          </Button>
        </div>

        <Button variant="ghost" size="sm" onClick={onBackToList} data-testid="result-back-to-list">
          <ArrowLeft data-icon="inline-start" />
          <span>Quay lại danh sách {partLabel}</span>
        </Button>
      </CardContent>
    </Card>
  );
};
