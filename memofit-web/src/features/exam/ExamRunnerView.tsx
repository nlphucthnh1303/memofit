import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Flag,
  Headphones,
  PaperPlaneRight,
  Question,
  X
} from '@phosphor-icons/react';
import { type ExamDetail, type ExamResultData, examService } from '../../services/examService';
import { type ApiError } from '../../services/apiClient';
import { Button } from '../../components/ui/button';
import { IconButton } from '../../components/ui/IconButton';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { FormError } from '../../components/ui/FormError';
import { AudioPlayer } from '../../components/ui/AudioPlayer';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/feedback/EmptyState';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { cn } from 'cn';
import { ExamPassagePanel } from './ExamPassagePanel';
import { ExamQuestionCard } from './ExamQuestionCard';
import {
  EXAM_PLAYBACK_RATES,
  buildOrderedExamEntries,
  clearExamDraft,
  formatExamClock,
  groupExamEntriesIntoUnits,
  saveExamDraft,
  type ExamDraftState
} from './examHelpers';

interface ExamRunnerViewProps {
  exam: ExamDetail;
  userId?: number | string;
  initialDraft?: ExamDraftState | null;
  onSubmit: (result: ExamResultData) => void;
  onExit: () => void;
}

export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({
  exam,
  userId,
  initialDraft,
  onSubmit,
  onExit
}) => {
  const entries = useMemo(() => buildOrderedExamEntries(exam), [exam]);
  const units = useMemo(() => groupExamEntriesIntoUnits(entries), [entries]);
  const totalLimitSeconds = Math.max(60, (exam.time_limit_minutes || 30) * 60);
  const initialRemainingSeconds =
    initialDraft && initialDraft.remainingSeconds > 0
      ? Math.min(totalLimitSeconds, initialDraft.remainingSeconds)
      : totalLimitSeconds;

  const [currentUnitIndex, setCurrentUnitIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>(() => initialDraft?.answers || {});
  const [flaggedIds, setFlaggedIds] = useState<number[]>(() => initialDraft?.flaggedIds || []);
  const [timeLeft, setTimeLeft] = useState(initialRemainingSeconds);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isConfirmSubmitOpen, setIsConfirmSubmitOpen] = useState(false);
  const [isConfirmExitOpen, setIsConfirmExitOpen] = useState(false);

  const answersRef = useRef<Record<number, string>>(answers);
  const flaggedIdsRef = useRef<number[]>(flaggedIds);
  const timeLeftRef = useRef(initialRemainingSeconds);
  const deadlineMsRef = useRef(Date.now() + initialRemainingSeconds * 1000);
  const autoSubmittedRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const pendingScrollQuestionIdRef = useRef<number | null>(null);

  const persistCurrentDraft = useCallback(() => {
    if (Object.keys(answersRef.current).length === 0 && flaggedIdsRef.current.length === 0) {
      clearExamDraft(userId, exam.id);
      return;
    }
    saveExamDraft(userId, exam.id, {
      answers: answersRef.current,
      flaggedIds: flaggedIdsRef.current,
      remainingSeconds: timeLeftRef.current,
      savedAt: Date.now()
    });
  }, [userId, exam.id]);

  useEffect(() => {
    answersRef.current = answers;
    flaggedIdsRef.current = flaggedIds;
    persistCurrentDraft();
  }, [answers, flaggedIds, persistCurrentDraft]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      persistCurrentDraft();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [persistCurrentDraft]);

  useEffect(() => {
    const timer = setInterval(() => {
      const nextSeconds = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      timeLeftRef.current = nextSeconds;
      setTimeLeft(nextSeconds);
      if (nextSeconds <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const submitExamWithAnswers = useCallback(
    async (answerMap: Record<number, string>, spentSeconds: number) => {
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setSubmitError(null);

      const payload = Object.entries(answerMap).map(([qId, ans]) => ({
        question_id: Number(qId),
        user_answer: ans
      }));

      try {
        const res = await examService.submitExam(exam.id, payload, spentSeconds);
        clearExamDraft(userId, exam.id);
        setIsConfirmSubmitOpen(false);
        onSubmit(res);
      } catch (err) {
        const apiError = err as ApiError;
        setSubmitError(apiError?.message || 'Có lỗi xảy ra khi chấm điểm bài thi. Vui lòng thử lại.');
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [exam.id, userId, onSubmit]
  );

  useEffect(() => {
    if (timeLeft === 0 && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      submitExamWithAnswers(answersRef.current, totalLimitSeconds);
    }
  }, [timeLeft, totalLimitSeconds, submitExamWithAnswers]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isConfirmSubmitOpen || isConfirmExitOpen) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === 'ArrowLeft') {
        setCurrentUnitIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === 'ArrowRight') {
        setCurrentUnitIndex((prev) => Math.min(units.length - 1, prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConfirmSubmitOpen, isConfirmExitOpen, units.length]);

  const handleSelectOption = (questionId: number, opt: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: opt
    }));
  };

  const handleToggleFlag = (questionId: number) => {
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]
    );
  };

  const handleJumpToQuestion = (questionId: number) => {
    const unitIdx = units.findIndex((unit) => unit.entries.some((e) => e.question.id === questionId));
    if (unitIdx < 0) return;
    if (unitIdx === currentUnitIndex) {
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
  }, [currentUnitIndex]);

  const handleManualSubmit = () => {
    const elapsedSeconds = Math.max(0, totalLimitSeconds - timeLeftRef.current);
    submitExamWithAnswers(answersRef.current, elapsedSeconds);
  };

  const handleRequestExit = () => {
    if (answeredCount === 0 && flaggedIds.length === 0) {
      onExit();
      return;
    }
    setIsConfirmExitOpen(true);
  };

  const activeUnit = units[currentUnitIndex] || null;
  const answeredCount = entries.filter((e) => Boolean(answers[e.question.id]?.trim())).length;
  const unansweredCount = Math.max(0, entries.length - answeredCount);
  const flaggedSet = useMemo(() => new Set(flaggedIds), [flaggedIds]);
  const activeUnitQuestionIds = useMemo(
    () => new Set((activeUnit?.entries || []).map((e) => e.question.id)),
    [activeUnit]
  );
  const isLowTime = timeLeft <= 60;
  const hasSplitPane = Boolean(activeUnit && (activeUnit.passage || activeUnit.imageUrl));

  return (
    <div className="w-full flex flex-col gap-5" data-testid="exam-runner-view">
      <div className="sticky top-16 z-20 rounded-2xl border-2 border-line bg-surface/95 backdrop-blur-sm p-3.5 sm:px-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <IconButton
              size="md"
              label="Thoát bài kiểm tra"
              title="Thoát"
              className="-ml-1"
              onClick={handleRequestExit}
            >
              <X className="size-5" />
            </IconButton>
            <div className="min-w-0">
              <h1 className="font-heading text-sm sm:text-base font-extrabold text-ink truncate m-0">
                {exam.title}
              </h1>
              {activeUnit && (
                <p className="text-xs font-semibold text-ink-muted m-0">
                  {activeUnit.title} · Đã chọn {answeredCount}/{entries.length} câu
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              title="Thời gian còn lại"
              className={cn(
                'h-9 px-3 rounded-xl border-2 flex items-center gap-1.5 text-xs font-extrabold tabular-nums',
                isLowTime
                  ? 'bg-danger-soft border-danger-line text-danger-ink'
                  : 'bg-sunken border-line text-ink'
              )}
            >
              <Clock className="size-4" />
              <span>{formatExamClock(timeLeft)}</span>
            </div>

            <Button
              variant="brand"
              size="sm"
              disabled={isSubmitting || entries.length === 0}
              isLoading={isSubmitting}
              onClick={() => setIsConfirmSubmitOpen(true)}
            >
              <PaperPlaneRight data-icon="inline-start" />
              <span>Nộp bài thi</span>
            </Button>
          </div>
        </div>

        <ProgressBar
          value={entries.length ? (answeredCount / entries.length) * 100 : 0}
          label="Tiến độ hoàn thành bài thi"
          className="w-full"
        />

        {activeUnit?.audioUrl && (
          <div className="rounded-xl border border-line bg-sunken p-2.5 sm:px-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-ink shrink-0">
              <Headphones className="size-4" />
              <span>Audio bài nghe</span>
            </div>
            <div className="flex-1 min-w-0">
              <AudioPlayer
                key={activeUnit.audioUrl}
                src={activeUnit.audioUrl}
                label="Audio đề thi TOEIC"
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
      </div>

      {submitError && <FormError message={submitError} />}

      {!activeUnit ? (
        <EmptyState
          icon={<Question className="w-6 h-6" />}
          title="Bài kiểm tra này chưa có câu hỏi"
          description="Vui lòng quay lại và chọn một bài kiểm tra khác."
          actionText="Thoát"
          onAction={onExit}
        />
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
                {activeUnit.entries.map((entry) => (
                  <ExamQuestionCard
                    key={entry.question.id}
                    entry={entry}
                    mode="PRACTICE"
                    selectedAnswer={answers[entry.question.id] || ''}
                    isFlagged={flaggedSet.has(entry.question.id)}
                    isDisabled={isSubmitting}
                    hideImage={resolveAssetUrl(entry.question.image_url) === activeUnit.imageUrl}
                    onSelectAnswer={handleSelectOption}
                    onToggleFlag={handleToggleFlag}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t-2 border-line">
              <Button
                variant="secondary"
                disabled={currentUnitIndex === 0}
                onClick={() => setCurrentUnitIndex(Math.max(0, currentUnitIndex - 1))}
              >
                <ArrowLeft data-icon="inline-start" />
                <span>Phần trước</span>
              </Button>

              <span className="text-xs font-bold text-ink-muted tabular-nums">
                Mục {currentUnitIndex + 1}/{units.length}
              </span>

              {currentUnitIndex < units.length - 1 ? (
                <Button onClick={() => setCurrentUnitIndex(currentUnitIndex + 1)}>
                  <span>Phần tiếp</span>
                  <ArrowRight data-icon="inline-end" />
                </Button>
              ) : (
                <Button
                  variant="brand"
                  onClick={() => setIsConfirmSubmitOpen(true)}
                  isLoading={isSubmitting}
                >
                  <PaperPlaneRight data-icon="inline-start" />
                  <span>Nộp bài thi</span>
                </Button>
              )}
            </div>
          </div>

          <aside
            aria-label="Bảng điều hướng câu hỏi"
            className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-4 xl:sticky xl:top-24"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-sm font-extrabold text-ink m-0">Bảng câu hỏi</h2>
              <span className="text-xs font-bold text-ink-soft tabular-nums">
                {answeredCount}/{entries.length}
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-10 xl:grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-0.5">
              {entries.map((entry) => {
                const qId = entry.question.id;
                const isCurrent = activeUnitQuestionIds.has(qId);
                const isAnswered = Boolean(answers[qId]?.trim());
                const isFlagged = flaggedSet.has(qId);

                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => handleJumpToQuestion(qId)}
                    aria-label={`Câu ${entry.displayNumber}${isAnswered ? ', đã trả lời' : ''}${isFlagged ? ', đã đánh dấu' : ''}`}
                    className={cn(
                      'relative h-9 rounded-lg border-2 text-xs font-extrabold tabular-nums transition-colors flex items-center justify-center',
                      isCurrent && 'ring-2 ring-brand/40 border-brand',
                      !isCurrent && isFlagged && 'border-accent bg-accent-soft text-accent-ink',
                      !isCurrent && !isFlagged && isAnswered && 'border-brand-line bg-brand-soft text-brand-ink',
                      !isCurrent && !isFlagged && !isAnswered && 'border-line bg-surface text-ink-soft hover:bg-sunken',
                      isCurrent && isAnswered && 'bg-brand text-white',
                      isCurrent && !isAnswered && 'bg-brand-soft text-brand-ink'
                    )}
                  >
                    <span>{entry.displayNumber}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-accent border border-surface" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line text-[11px] font-bold text-ink-muted">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-brand-soft border border-brand-line shrink-0" />
                <span>Đã làm ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-accent-soft border border-accent shrink-0" />
                <span>Cờ ({flaggedIds.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-surface border border-line shrink-0" />
                <span>Còn ({unansweredCount})</span>
              </div>
            </div>

            <Button
              variant="brand"
              size="md"
              fullWidth
              isLoading={isSubmitting}
              onClick={() => setIsConfirmSubmitOpen(true)}
            >
              <PaperPlaneRight data-icon="inline-start" />
              <span>Chấm điểm bài thi</span>
            </Button>
          </aside>
        </div>
      )}

      <Modal
        isOpen={isConfirmSubmitOpen}
        onClose={() => !isSubmitting && setIsConfirmSubmitOpen(false)}
        title="Xác nhận nộp bài thi"
        description="Hệ thống sẽ chấm điểm và lưu kết quả vào lịch sử học tập của bạn."
        maxWidth="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setIsConfirmSubmitOpen(false)}
            >
              Kiểm tra lại
            </Button>
            <Button
              variant="brand"
              isLoading={isSubmitting}
              onClick={handleManualSubmit}
              data-testid="confirm-submit-exam"
            >
              {isSubmitting ? 'Đang chấm điểm...' : 'Nộp bài ngay'}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 text-sm">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-brand-soft p-3">
              <div className="font-heading text-lg font-extrabold text-brand-ink tabular-nums">{answeredCount}</div>
              <div className="text-xs font-semibold text-ink-soft">Đã chọn</div>
            </div>
            <div className="rounded-xl bg-sunken p-3">
              <div className="font-heading text-lg font-extrabold text-ink tabular-nums">{unansweredCount}</div>
              <div className="text-xs font-semibold text-ink-soft">Chưa chọn</div>
            </div>
            <div className="rounded-xl bg-accent-soft p-3">
              <div className="font-heading text-lg font-extrabold text-accent-ink tabular-nums flex items-center justify-center gap-1">
                <Flag className="size-4" weight="fill" />
                <span>{flaggedIds.length}</span>
              </div>
              <div className="text-xs font-semibold text-ink-soft">Đánh dấu</div>
            </div>
          </div>

          {unansweredCount > 0 && (
            <p className="text-xs text-ink-soft leading-relaxed m-0">
              Bạn vẫn còn {unansweredCount} câu chưa chọn đáp án. Những câu bỏ trống sẽ tính là chưa đúng.
            </p>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={isConfirmExitOpen}
        onClose={() => setIsConfirmExitOpen(false)}
        title="Thoát khỏi phòng thi?"
        description="Các đáp án bạn đã chọn sẽ được lưu tạm trên trình duyệt để có thể làm tiếp sau."
        maxWidth="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" onClick={() => setIsConfirmExitOpen(false)}>
              Tiếp tục làm bài
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                persistCurrentDraft();
                setIsConfirmExitOpen(false);
                onExit();
              }}
            >
              Thoát phòng thi
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-soft m-0 leading-relaxed">
          Hiện bạn đã trả lời {answeredCount}/{entries.length} câu. Thời gian còn lại lúc thoát ({formatExamClock(timeLeft)}) sẽ được bảo lưu trong nháp.
        </p>
      </Modal>
    </div>
  );
};
