import React, { useEffect, useState } from 'react';
import { Clock, HelpCircle, ArrowRight, ListChecks } from 'lucide-react';
import { examService, type ExamDetail, type ExamResultData, type ExamSummary } from '../../services/examService';
import { type ApiError } from '../../services/apiClient';
import { ExamIntroView } from './ExamIntroView';
import { ExamRunnerView } from './ExamRunnerView';
import { ExamResultView } from './ExamResultView';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useToast } from '../../components/feedback/ToastContainer';
import { Button } from '../../components/ui/button';
import { useGameStore } from '../../stores/gameStore';

export const ExamView: React.FC = () => {
  const { setActiveTab } = useGameStore();
  const { showToast } = useToast();

  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [selectedExamDetail, setSelectedExamDetail] = useState<ExamDetail | null>(null);
  const [examState, setExamState] = useState<'LIST' | 'INTRO' | 'RUNNING' | 'RESULT'>('LIST');
  const [examResult, setExamResult] = useState<ExamResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openingExamId, setOpeningExamId] = useState<number | null>(null);

  const fetchExams = async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await examService.getExams();
      setExams(data);
    } catch (err) {
      const apiError = err as ApiError;
      setExams([]);
      setLoadError(apiError?.message || 'Không thể tải danh sách bài kiểm tra');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleSelectExam = async (examId: number) => {
    setOpeningExamId(examId);
    try {
      const detail = await examService.getExam(examId);
      setSelectedExamDetail(detail);
      setExamState('INTRO');
    } catch (err) {
      const apiError = err as ApiError;
      setSelectedExamDetail(null);
      showToast(apiError?.message || 'Không thể mở bài kiểm tra', 'error');
    } finally {
      setOpeningExamId(null);
    }
  };

  if (examState === 'INTRO' && selectedExamDetail) {
    return (
      <ExamIntroView exam={selectedExamDetail} onStart={() => setExamState('RUNNING')} onBack={() => setExamState('LIST')} />
    );
  }

  if (examState === 'RUNNING' && selectedExamDetail) {
    return (
      <ExamRunnerView
        exam={selectedExamDetail}
        onSubmit={(res) => {
          setExamResult(res);
          setExamState('RESULT');
        }}
        onExit={() => setExamState('LIST')}
      />
    );
  }

  if (examState === 'RESULT' && examResult) {
    return (
      <ExamResultView
        result={examResult}
        onExploreRoadmap={() => {
          setActiveTab('foundation');
          setExamState('LIST');
        }}
      />
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Kiểm tra xếp lớp CEFR</h1>
        <p className="mt-1 text-sm text-ink-soft leading-relaxed max-w-lg">
          Bài làm được chấm tự động và xếp bạn vào một trong sáu cấp độ, từ A1 đến C2.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : loadError ? (
        <ErrorAlert title="Không thể tải danh sách bài kiểm tra" message={loadError} onRetry={fetchExams} />
      ) : exams.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="w-6 h-6" strokeWidth={1.75} />}
          title="Chưa có bài kiểm tra nào"
          description="Các bài kiểm tra xếp lớp mới sẽ sớm được cập nhật."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {exams.map((exam) => (
            <article key={exam.id} className="rounded-xl border border-line bg-surface p-5 flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-brand-soft text-brand-ink flex items-center justify-center">
                  <ListChecks className="w-5 h-5" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-ink leading-snug">{exam.title}</h2>
                  {exam.description && (
                    <p className="mt-1 text-sm text-ink-soft leading-relaxed line-clamp-2">{exam.description}</p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-ink-muted tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                      {exam.time_limit_minutes} phút
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" strokeWidth={2} />
                      {exam.total_questions} câu hỏi
                    </span>
                  </div>
                </div>
              </div>
              <Button
                variant="secondary"
                fullWidth
                isLoading={openingExamId === exam.id}
                disabled={openingExamId !== null}
                onClick={() => handleSelectExam(exam.id)}
              >
                <span>Xem thông tin & Vào thi</span>
                {openingExamId !== exam.id && <ArrowRight className="w-4 h-4" strokeWidth={2} />}
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
