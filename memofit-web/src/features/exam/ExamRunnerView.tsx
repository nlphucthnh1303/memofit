import React, { useState, useEffect } from 'react';
import { Clock, Check, ArrowRight, ArrowLeft, X, Question } from '@phosphor-icons/react';
import { type ExamDetail, type ExamResultData, examService } from '../../services/examService';
import { type ApiError } from '../../services/apiClient';
import { Button } from '../../components/ui/button';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { IconButton } from '../../components/ui/IconButton';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { FormError } from '../../components/ui/FormError';
import { EmptyState } from '../../components/feedback/EmptyState';

interface ExamRunnerViewProps {
  exam: ExamDetail;
  onSubmit: (result: ExamResultData) => void;
  onExit: () => void;
}

export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({ exam, onSubmit, onExit }) => {
  const questions = exam.exam_questions?.map((eq) => eq.questions) || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState((exam.time_limit_minutes || 30) * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQ = questions[currentIndex];

  const handleSelectOption = (questionId: number, opt: string) => {
    setAnswers({
      ...answers,
      [questionId]: opt
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const payload = Object.entries(answers).map(([qId, ans]) => ({
      question_id: parseInt(qId),
      user_answer: ans
    }));

    try {
      const res = await examService.submitExam(exam.id, payload);
      onSubmit(res);
    } catch (err) {
      const apiError = err as ApiError;
      setSubmitError(apiError?.message || 'Có lỗi xảy ra khi chấm điểm bài thi. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const isLowTime = timeLeft <= 60;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <IconButton size="md" label="Thoát bài kiểm tra" title="Thoát" className="-ml-1.5" onClick={onExit}>
          <X className="size-5" />
        </IconButton>
        <ProgressBar
          value={questions.length ? (answeredCount / questions.length) * 100 : 0}
          label="Số câu đã trả lời"
          className="flex-1"
        />
        <div
          title="Thời gian còn lại"
          className={`shrink-0 h-8 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-bold tabular-nums ${
            isLowTime ? 'bg-danger-soft border-danger-line text-danger-ink' : 'bg-sunken border-line text-ink'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-bold text-ink truncate">{exam.title}</span>
        <span className="shrink-0 text-xs font-bold text-ink-muted tabular-nums">
          Câu {currentIndex + 1}/{questions.length || 1}
        </span>
      </div>

      {submitError && <FormError message={submitError} />}

      {questions.length > 0 && (
        <div data-testid="exam-question-nav" className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;
            return (
              <ChoiceCard
                key={q.id || idx}
                variant="step"
                semantics={isCurrent ? 'step' : 'plain'}
                selected={isCurrent}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Câu ${idx + 1}${isAnswered ? ', đã trả lời' : ''}`}
                className={`size-9 shrink-0 text-center text-xs font-bold tabular-nums ${
                  !isCurrent && isAnswered ? 'bg-brand-soft border-brand-line text-brand-ink' : ''
                }`}
              >
                {idx + 1}
              </ChoiceCard>
            );
          })}
        </div>
      )}

      {!currentQ ? (
        <EmptyState
          icon={<Question className="w-6 h-6" />}
          title="Bài kiểm tra này chưa có câu hỏi"
          description="Vui lòng quay lại và chọn một bài kiểm tra khác."
          actionText="Thoát"
          onAction={onExit}
        />
      ) : (
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs font-bold text-ink-muted">Câu hỏi {currentIndex + 1}</p>
            <h2 data-testid="exam-question-text" className="mt-1 text-lg sm:text-xl font-extrabold text-ink leading-snug">
              {currentQ.question_text}
            </h2>
          </div>

          {currentQ.options && currentQ.options.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = answers[currentQ.id] === opt;
                return (
                  <ChoiceCard
                    key={opt}
                    variant="tile"
                    selected={isSelected}
                    onClick={() => handleSelectOption(currentQ.id, opt)}
                    className="w-full min-h-12 px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3"
                  >
                    <span>{opt}</span>
                    {isSelected && <Check className="w-4 h-4 shrink-0" />}
                  </ChoiceCard>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-sunken px-4 py-3 text-sm text-ink-soft">Câu hỏi này chưa có phương án trả lời.</p>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t-2 border-line">
            <Button variant="secondary" onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>
              <ArrowLeft data-icon="inline-start" />
              <span>Câu trước</span>
            </Button>

            {currentIndex < questions.length - 1 ? (
              <Button onClick={() => setCurrentIndex(currentIndex + 1)}>
                <span>Câu sau</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
            ) : (
              <Button variant="brand" onClick={handleSubmit} isLoading={isSubmitting}>
                {isSubmitting ? 'Đang chấm điểm…' : 'Nộp bài thi'}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
