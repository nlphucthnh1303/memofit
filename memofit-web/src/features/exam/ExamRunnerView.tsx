import React, { useState, useEffect } from 'react';
import { Clock, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { type ExamDetail, type ExamResultData, examService } from '../../services/examService';

interface ExamRunnerViewProps {
  exam: ExamDetail;
  onSubmit: (result: ExamResultData) => void;
  onExit: () => void;
}

export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({
  exam,
  onSubmit,
  onExit
}) => {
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

  const currentQ = questions[currentIndex] || {
    id: 1,
    question_type: 'MULTIPLE_CHOICE',
    question_text: 'Ms. Henderson requested that all team members submit their weekly reports ___ 5:00 PM on Friday.',
    options: ['by', 'until', 'during', 'while']
  };

  const handleSelectOption = (opt: string) => {
    setAnswers({
      ...answers,
      [currentQ.id]: opt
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
    } catch (e: any) {
      setSubmitError(e?.response?.data?.message || 'Có lỗi xảy ra khi chấm điểm bài thi. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto w-full p-4 flex flex-col space-y-4 pb-24">
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="text-slate-500 hover:text-slate-900 dark:hover:text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            Thoát
          </button>
          <div>
            <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block truncate max-w-xs">{exam.title}</span>
            <span className="text-[10px] text-slate-400">
              Câu {currentIndex + 1}/{questions.length || 1}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-mono text-xs font-semibold">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      {submitError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
          {submitError}
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {questions.map((q, idx) => {
          const isAnswered = answers[q.id] !== undefined;
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={q.id || idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-8 h-8 rounded-xl font-bold text-xs shrink-0 transition ${
                isCurrent
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : isAnswered
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            CÂU HỎI {currentIndex + 1}
          </span>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
            {currentQ.question_text}
          </h2>
        </div>

        <div className="space-y-2">
          {(currentQ.options || ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D']).map((opt) => {
            const isSelected = answers[currentQ.id] === opt;
            return (
              <button
                key={opt}
                onClick={() => handleSelectOption(opt)}
                className={`w-full p-3.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span>{opt}</span>
                {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
              </button>
            );
          })}
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Câu trước</span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex(currentIndex + 1)}
              className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 flex items-center gap-1 shadow-xs"
            >
              <span>Câu sau</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 flex items-center gap-1 shadow-xs"
            >
              <span>{isSubmitting ? 'Đang chấm điểm...' : 'Nộp bài thi'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
