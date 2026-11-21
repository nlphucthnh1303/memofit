import React, { useState, useEffect } from 'react';
import { Clock, Check, ArrowRight, ArrowLeft, X, HelpCircle } from 'lucide-react';
import { type ExamDetail, type ExamResultData, examService } from '../../services/examService';
import { type ApiError } from '../../services/apiClient';
import { Button } from '../../components/ui/Button';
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
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onExit}
          aria-label="Thoát bài kiểm tra"
          title="Thoát"
          className="w-10 h-10 -ml-2 shrink-0 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-sunken transition-colors"
        >
          <X className="w-6 h-6" strokeWidth={2.5} />
        </button>
        <ProgressBar
          value={questions.length ? (answeredCount / questions.length) * 100 : 0}
          label="Số câu đã trả lời"
          className="flex-1"
        />
        <div
          title="Thời gian còn lại"
          className={`shrink-0 h-10 px-3 rounded-xl flex items-center gap-1.5 text-[15px] font-extrabold tabular-nums ${
            isLowTime ? 'bg-danger-soft text-danger-ink' : 'bg-sunken text-ink'
          }`}
        >
          <Clock className="w-4 h-4" strokeWidth={2.5} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-bold text-ink truncate">{exam.title}</span>
        <span className="shrink-0 text-sm font-semibold text-ink-muted tabular-nums">
          Câu {currentIndex + 1}/{questions.length || 1}
        </span>
      </div>

      {submitError && <FormError message={submitError} />}

      {questions.length > 0 && (
        <div data-testid="exam-question-nav" className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`w-10 h-10 shrink-0 rounded-xl border-2 text-sm font-extrabold transition-colors ${
                  isCurrent
                    ? 'bg-brand border-brand text-on-brand'
                    : isAnswered
                    ? 'bg-brand-soft border-brand-line text-brand-ink'
                    : 'bg-surface border-line text-ink-muted hover:bg-sunken'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      )}

      {!currentQ ? (
        <EmptyState
          icon={<HelpCircle className="w-8 h-8" strokeWidth={2} />}
          title="Bài kiểm tra này chưa có câu hỏi"
          description="Vui lòng quay lại và chọn một bài kiểm tra khác."
          actionText="Thoát"
          onAction={onExit}
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-sm font-bold text-brand">Câu hỏi {currentIndex + 1}</p>
            <h2 data-testid="exam-question-text" className="mt-1 text-xl sm:text-2xl font-extrabold text-ink leading-snug">
              {currentQ.question_text}
            </h2>
          </div>

          {currentQ.options && currentQ.options.length > 0 ? (
            <div className="flex flex-col gap-3">
              {currentQ.options.map((opt) => {
                const isSelected = answers[currentQ.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, opt)}
                    aria-pressed={isSelected}
                    className={`press press-sm w-full min-h-14 px-4 py-3 rounded-2xl border-2 text-left text-[16px] font-semibold flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-brand-soft border-brand text-brand-ink [--press-edge:var(--mf-brand)]'
                        : 'bg-surface border-line text-ink hover:bg-sunken'
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelected && <Check className="w-5 h-5 shrink-0" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-2xl bg-sunken px-4 py-3 text-[15px] text-ink-soft">Câu hỏi này chưa có phương án trả lời.</p>
          )}

          <div className="flex items-center justify-between gap-3 pt-5 border-t-2 border-line">
            <Button variant="secondary" onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>
              <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
              <span>Câu trước</span>
            </Button>

            {currentIndex < questions.length - 1 ? (
              <Button onClick={() => setCurrentIndex(currentIndex + 1)}>
                <span>Câu sau</span>
                <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
              </Button>
            ) : (
              <Button variant="accent" onClick={handleSubmit} isLoading={isSubmitting}>
                {isSubmitting ? 'Đang chấm điểm...' : 'Nộp bài thi'}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
