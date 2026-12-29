import React from 'react';
import { Check, CheckCircle, Flag, XCircle } from '@phosphor-icons/react';
import { type ExamReviewItem } from '../../services/examService';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { formatPartLabel } from '../../lib/toeicLabels';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { cn } from 'cn';
import { EXAM_OPTION_LETTERS, type NormalizedExamEntry } from './examHelpers';

interface ExamQuestionCardProps {
  entry: NormalizedExamEntry;
  selectedAnswer: string;
  isFlagged?: boolean;
  mode: 'PRACTICE' | 'REVIEW';
  reviewItem?: ExamReviewItem;
  isDisabled?: boolean;
  hideImage?: boolean;
  onSelectAnswer?: (questionId: number, value: string) => void;
  onToggleFlag?: (questionId: number) => void;
}

const isSameOption = (opt: string, target?: string | null) =>
  Boolean(target && opt.trim().toLowerCase() === target.trim().toLowerCase());

export const ExamQuestionCard: React.FC<ExamQuestionCardProps> = ({
  entry,
  selectedAnswer,
  isFlagged = false,
  mode,
  reviewItem,
  isDisabled = false,
  hideImage = false,
  onSelectAnswer,
  onToggleFlag
}) => {
  const { question, displayNumber, partLabel } = entry;
  const options = Array.isArray(question.options) ? question.options : [];
  const isReview = mode === 'REVIEW';
  const resolvedImageUrl = !hideImage ? resolveAssetUrl(question.image_url) : null;

  return (
    <div
      id={`exam-q-${question.id}`}
      data-testid={`exam-question-${question.id}`}
      className="rounded-2xl border-2 border-line bg-surface p-4 sm:p-5 flex flex-col gap-4 scroll-mt-24"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-heading text-sm font-extrabold text-brand-ink">Câu {displayNumber}</span>
          {partLabel && (
            <span className="text-xs font-medium text-ink-muted">
              · {formatPartLabel(entry.partKey) || partLabel}
            </span>
          )}
          {isReview && reviewItem && (
            <Badge variant={reviewItem.is_correct ? 'success' : 'danger'} size="sm">
              {reviewItem.is_correct
                ? 'Đúng'
                : selectedAnswer
                  ? 'Sai'
                  : 'Chưa trả lời'}
            </Badge>
          )}
        </div>

        {!isReview && onToggleFlag && (
          <Button
            type="button"
            size="xs"
            variant={isFlagged ? 'soft' : 'ghost'}
            aria-pressed={isFlagged}
            onClick={() => onToggleFlag(question.id)}
            className={cn(isFlagged ? 'text-accent-ink bg-accent-soft' : 'text-ink-muted')}
          >
            <Flag weight={isFlagged ? 'fill' : 'regular'} className="size-3.5" />
            <span>{isFlagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
          </Button>
        )}
      </div>

      <h2
        data-testid="exam-question-text"
        className="font-heading text-base font-extrabold text-ink leading-snug m-0"
      >
        {question.question_text}
      </h2>

      {resolvedImageUrl && (
        <div className="rounded-xl border border-line bg-sunken p-2 flex justify-center">
          <img
            src={resolvedImageUrl}
            alt={question.question_text}
            loading="lazy"
            className="max-h-60 w-auto rounded-lg object-contain"
          />
        </div>
      )}

      {options.length > 0 ? (
        <div className="flex flex-col gap-2">
          {options.map((opt, idx) => {
            const letter = EXAM_OPTION_LETTERS[idx] || String(idx + 1);
            const isSelected = isSameOption(opt, selectedAnswer);
            const isCorrectOpt = isReview && isSameOption(opt, reviewItem?.correct_answer);
            const isWrongSelected = isReview && isSelected && !reviewItem?.is_correct;

            return (
              <button
                key={`${question.id}-${idx}`}
                type="button"
                disabled={isDisabled || isReview}
                aria-pressed={isSelected}
                onClick={() => onSelectAnswer?.(question.id, opt)}
                className={cn(
                  'w-full min-h-12 px-3.5 py-2.5 rounded-xl border-2 text-left text-sm font-semibold transition-colors flex items-center justify-between gap-3',
                  !isReview && isSelected && 'border-brand bg-brand-soft text-brand-ink',
                  !isReview && !isSelected && 'border-line bg-surface text-ink hover:border-brand/50 hover:bg-sunken',
                  isReview && 'cursor-default',
                  isReview && isCorrectOpt && 'border-success-line bg-success-soft text-success-ink',
                  isReview && isWrongSelected && 'border-danger-line bg-danger-soft text-danger-ink',
                  isReview && !isCorrectOpt && !isWrongSelected && 'border-line bg-surface text-ink-soft'
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      'size-7 shrink-0 rounded-lg border text-xs font-extrabold flex items-center justify-center',
                      !isReview && isSelected && 'border-brand bg-brand text-white',
                      !isReview && !isSelected && 'border-line bg-sunken text-ink-muted',
                      isReview && isCorrectOpt && 'border-success-line bg-success-ink text-white',
                      isReview && isWrongSelected && 'border-danger-line bg-danger-ink text-white',
                      isReview && !isCorrectOpt && !isWrongSelected && 'border-line bg-sunken text-ink-muted'
                    )}
                  >
                    {letter}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </span>
                {!isReview && isSelected && <Check className="size-4 shrink-0" />}
                {isReview && isCorrectOpt && <CheckCircle className="size-4 shrink-0" weight="fill" />}
                {isReview && isWrongSelected && <XCircle className="size-4 shrink-0" weight="fill" />}
              </button>
            );
          })}
        </div>
      ) : (
        <Input
          label="Câu trả lời của bạn"
          placeholder="Nhập đáp án..."
          value={selectedAnswer}
          disabled={isReview || isDisabled}
          onChange={(e) => onSelectAnswer?.(question.id, e.target.value)}
        />
      )}

      {isReview && reviewItem && (
        <div
          className={cn(
            'rounded-xl border p-3.5 flex flex-col gap-2',
            reviewItem.is_correct
              ? 'border-success-line bg-success-soft/70 text-success-ink'
              : 'border-danger-line bg-danger-soft/70 text-danger-ink'
          )}
        >
          <div className="flex items-center gap-2 font-heading text-sm font-extrabold">
            {reviewItem.is_correct ? <CheckCircle className="size-4" /> : <XCircle className="size-4" />}
            <span>
              {reviewItem.is_correct
                ? 'Bạn đã chọn đúng'
                : `Đáp án đúng: ${reviewItem.correct_answer || 'Chưa cập nhật'}`}
            </span>
          </div>

          {reviewItem.transcript && (
            <div className="rounded-lg border border-line bg-surface/90 p-3 text-xs text-ink whitespace-pre-line leading-relaxed">
              <span className="font-bold">Lời thoại: </span>
              <span>{reviewItem.transcript}</span>
            </div>
          )}

          {reviewItem.explanation && (
            <div className="text-xs text-ink leading-relaxed whitespace-pre-line">
              <span className="font-bold">Giải thích: </span>
              <span>{reviewItem.explanation}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
