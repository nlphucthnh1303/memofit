import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowCounterClockwise, ArrowLeft, ArrowRight, Headphones } from '@phosphor-icons/react';
import { type ExamDetail, type ExamResultData, type ExamReviewItem } from '../../services/examService';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { AudioPlayer } from '../../components/ui/AudioPlayer';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { cn } from 'cn';
import { ExamPassagePanel } from './ExamPassagePanel';
import { ExamQuestionCard } from './ExamQuestionCard';
import {
  EXAM_PLAYBACK_RATES,
  buildOrderedExamEntries,
  groupExamEntriesIntoUnits
} from './examHelpers';

interface ExamReviewViewProps {
  result: ExamResultData;
  onBackToResult: () => void;
  onBackToList: () => void;
  onRetryExam?: () => void;
}

type ReviewFilter = 'ALL' | 'CORRECT' | 'WRONG' | 'UNANSWERED';

export const ExamReviewView: React.FC<ExamReviewViewProps> = ({
  result,
  onBackToResult,
  onBackToList,
  onRetryExam
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('ALL');
  const [currentUnitIndex, setCurrentUnitIndex] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const pendingScrollQuestionIdRef = useRef<number | null>(null);

  const reviewItems = useMemo(() => result.review_items || [], [result.review_items]);

  const reviewMap = useMemo(() => {
    const map = new Map<number, ExamReviewItem>();
    reviewItems.forEach((item) => map.set(item.question_id, item));
    return map;
  }, [reviewItems]);

  const counts = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    for (const item of reviewItems) {
      if (item.is_correct) {
        correct += 1;
      } else if (!item.user_answer?.trim()) {
        unanswered += 1;
      } else {
        wrong += 1;
      }
    }
    return { all: reviewItems.length, correct, wrong, unanswered };
  }, [reviewItems]);

  const allEntries = useMemo(() => {
    const syntheticDetail: ExamDetail = {
      id: result.exam_id,
      title: result.exam_title || 'Chi tiết đáp án',
      exam_type: result.exam_type,
      toeic_part: result.toeic_part,
      time_limit_minutes: 0,
      total_questions: reviewItems.length,
      exam_questions: reviewItems.map((item, idx) => ({
        id: idx + 1,
        order_index: item.order_index || idx + 1,
        questions: {
          id: item.question_id,
          skill: item.skill,
          toeic_part: item.toeic_part,
          question_type: item.question_type,
          question_text: item.question_text,
          options: item.options,
          audio_url: item.audio_url,
          image_url: item.image_url,
          metadata: item.metadata,
          passage: item.passage
        }
      }))
    };
    return buildOrderedExamEntries(syntheticDetail);
  }, [result.exam_id, result.exam_title, result.exam_type, result.toeic_part, reviewItems]);

  const filteredUnits = useMemo(() => {
    const baseUnits = groupExamEntriesIntoUnits(allEntries);
    if (filter === 'ALL') return baseUnits;

    return baseUnits
      .map((unit) => ({
        ...unit,
        entries: unit.entries.filter((entry) => {
          const item = reviewMap.get(entry.question.id);
          if (!item) return false;
          if (filter === 'CORRECT') return item.is_correct;
          if (filter === 'WRONG') return !item.is_correct && Boolean(item.user_answer?.trim());
          return !item.user_answer?.trim();
        })
      }))
      .filter((unit) => unit.entries.length > 0);
  }, [allEntries, filter, reviewMap]);

  const safeUnitIndex = Math.min(currentUnitIndex, Math.max(0, filteredUnits.length - 1));
  const activeUnit = filteredUnits[safeUnitIndex] || null;
  const hasSplitPane = Boolean(activeUnit && (activeUnit.passage || activeUnit.imageUrl));

  const handleFilterChange = (nextFilter: ReviewFilter) => {
    setFilter(nextFilter);
    setCurrentUnitIndex(0);
  };

  const handleJumpToQuestion = (questionId: number) => {
    const unitIdx = filteredUnits.findIndex((unit) =>
      unit.entries.some((e) => e.question.id === questionId)
    );
    if (unitIdx < 0) return;
    if (unitIdx === safeUnitIndex) {
      document.getElementById(`exam-q-${questionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    pendingScrollQuestionIdRef.current = questionId;
    setCurrentUnitIndex(unitIdx);
  };

  useEffect(() => {
    const targetId = pendingScrollQuestionIdRef.current;
    if (!targetId) return;
    pendingScrollQuestionIdRef.current = null;
    requestAnimationFrame(() => {
      document.getElementById(`exam-q-${targetId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [safeUnitIndex]);

  return (
    <div className="w-full flex flex-col gap-5" data-testid="exam-review-view">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="soft" size="sm" onClick={onBackToResult}>
            <ArrowLeft data-icon="inline-start" />
            <span>Tổng kết</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onBackToList}>
            <ArrowLeft data-icon="inline-start" />
            <span>Danh sách đề thi</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button size="xs" variant={filter === 'ALL' ? 'brand' : 'outline'} onClick={() => handleFilterChange('ALL')}>
            Tất cả ({counts.all})
          </Button>
          <Button size="xs" variant={filter === 'CORRECT' ? 'brand' : 'outline'} onClick={() => handleFilterChange('CORRECT')}>
            Đúng ({counts.correct})
          </Button>
          <Button size="xs" variant={filter === 'WRONG' ? 'brand' : 'outline'} onClick={() => handleFilterChange('WRONG')}>
            Sai ({counts.wrong})
          </Button>
          <Button size="xs" variant={filter === 'UNANSWERED' ? 'brand' : 'outline'} onClick={() => handleFilterChange('UNANSWERED')}>
            Chưa làm ({counts.unanswered})
          </Button>
          {onRetryExam && (
            <Button variant="outline" size="xs" onClick={onRetryExam}>
              <ArrowCounterClockwise data-icon="inline-start" />
              <span>Làm lại</span>
            </Button>
          )}
        </div>
      </div>

      {activeUnit?.audioUrl && (
        <div className="rounded-2xl border-2 border-line bg-surface p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-ink shrink-0">
            <Headphones className="size-4" />
            <span>Audio tham khảo</span>
          </div>
          <div className="flex-1 min-w-0">
            <AudioPlayer
              key={activeUnit.audioUrl}
              src={activeUnit.audioUrl}
              label="Audio xem lại đề thi"
              playbackRate={playbackRate}
            />
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {EXAM_PLAYBACK_RATES.map((rate) => (
              <Button
                key={rate}
                type="button"
                size="xs"
                variant={playbackRate === rate ? 'brand' : 'outline'}
                onClick={() => setPlaybackRate(rate)}
              >
                {rate}x
              </Button>
            ))}
          </div>
        </div>
      )}

      {!activeUnit ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink-muted">
            Không có câu hỏi nào khớp bộ lọc đã chọn.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_272px] gap-6 items-start">
          <div className="min-w-0 flex flex-col gap-5">
            <div className={cn('grid gap-5', hasSplitPane ? 'grid-cols-1 lg:grid-cols-12 items-start' : 'grid-cols-1')}>
              {hasSplitPane && (
                <div className="lg:col-span-6">
                  <ExamPassagePanel
                    passage={activeUnit.passage}
                    imageUrl={activeUnit.imageUrl}
                    imageAlt={activeUnit.title}
                  />
                </div>
              )}

              <div className={cn('flex flex-col gap-4', hasSplitPane ? 'lg:col-span-6' : '')}>
                {activeUnit.entries.map((entry) => {
                  const reviewItem = reviewMap.get(entry.question.id);
                  return (
                    <ExamQuestionCard
                      key={entry.question.id}
                      entry={entry}
                      mode="REVIEW"
                      selectedAnswer={reviewItem?.user_answer || ''}
                      reviewItem={reviewItem}
                      hideImage={resolveAssetUrl(entry.question.image_url) === activeUnit.imageUrl}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t-2 border-line">
              <Button
                variant="secondary"
                disabled={safeUnitIndex === 0}
                onClick={() => setCurrentUnitIndex(Math.max(0, safeUnitIndex - 1))}
              >
                <ArrowLeft data-icon="inline-start" />
                <span>Phần trước</span>
              </Button>
              <span className="text-xs font-bold text-ink-muted tabular-nums">
                Mục {safeUnitIndex + 1}/{filteredUnits.length}
              </span>
              <Button
                disabled={safeUnitIndex >= filteredUnits.length - 1}
                onClick={() => setCurrentUnitIndex(Math.min(filteredUnits.length - 1, safeUnitIndex + 1))}
              >
                <span>Phần tiếp</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </div>

          <aside
            aria-label="Danh sách câu đã chấm"
            className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-4 xl:sticky xl:top-24"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-sm font-extrabold text-ink m-0">Đáp án từng câu</h2>
              <span className="text-xs font-bold text-brand-ink tabular-nums">
                {result.correct_count}/{result.total_questions} đúng
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-10 xl:grid-cols-5 gap-1.5 max-h-[360px] overflow-y-auto pr-0.5">
              {filteredUnits.flatMap((unit) => unit.entries).map((entry) => {
                const reviewItem = reviewMap.get(entry.question.id);
                const isActive = activeUnit.entries.some((e) => e.question.id === entry.question.id);
                const isCorrect = Boolean(reviewItem?.is_correct);
                const isAnswered = Boolean(reviewItem?.user_answer?.trim());

                return (
                  <button
                    key={entry.question.id}
                    type="button"
                    onClick={() => handleJumpToQuestion(entry.question.id)}
                    className={cn(
                      'h-9 rounded-lg border-2 text-xs font-extrabold tabular-nums transition-colors flex items-center justify-center',
                      isActive && 'ring-2 ring-brand/40',
                      isCorrect && 'border-success-line bg-success-soft text-success-ink',
                      !isCorrect && isAnswered && 'border-danger-line bg-danger-soft text-danger-ink',
                      !isCorrect && !isAnswered && 'border-line bg-sunken text-ink-muted'
                    )}
                  >
                    {entry.displayNumber}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
