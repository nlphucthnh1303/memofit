import React, { useEffect, useState } from 'react';
import { Clock, Question, ArrowRight } from '@phosphor-icons/react';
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
import { PageHeader } from '../../components/layout/PageHeader';
import { CEFR_LEVELS } from '../../constants/cefrLevels';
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
    <div className="w-full flex flex-col gap-8">
      <PageHeader
        title="Kiểm tra xếp lớp CEFR"
        description="Bài làm được chấm tự động và xếp bạn vào một trong sáu cấp độ, từ A1 đến C2."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        <div className="min-w-0">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          ) : loadError ? (
            <ErrorAlert title="Không thể tải danh sách bài kiểm tra" message={loadError} onRetry={fetchExams} />
          ) : exams.length === 0 ? (
            <EmptyState
              icon={<Question className="size-6" />}
              title="Chưa có bài kiểm tra nào"
              description="Các bài kiểm tra xếp lớp mới sẽ sớm được cập nhật."
            />
          ) : (
            <div className="flex flex-col gap-4">
              {exams.map((exam) => (
                <article
                  key={exam.id}
                  className="rounded-2xl border-2 border-line bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-ink leading-snug text-balance">{exam.title}</h2>
                    {exam.description && (
                      <p className="mt-1 text-sm text-ink-soft leading-relaxed line-clamp-2">{exam.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-ink-muted tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        {exam.time_limit_minutes} phút
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Question className="size-3.5" />
                        {exam.total_questions} câu hỏi
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    className="shrink-0"
                    isLoading={openingExamId === exam.id}
                    disabled={openingExamId !== null}
                    onClick={() => handleSelectExam(exam.id)}
                  >
                    <span>Xem thông tin & vào thi</span>
                    {openingExamId !== exam.id && <ArrowRight data-icon="inline-end" />}
                  </Button>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside aria-labelledby="cefr-scale" className="rounded-2xl border-2 border-line bg-surface p-5 min-w-0">
          <h2 id="cefr-scale" className="text-sm font-extrabold text-ink">Sáu cấp độ CEFR</h2>
          <dl className="mt-3 flex flex-col gap-2.5">
            {CEFR_LEVELS.map((level) => (
              <div key={level.code} className="flex items-baseline gap-3">
                <dt className="shrink-0 w-8 font-heading text-sm font-extrabold text-brand-ink">{level.code}</dt>
                <dd className="text-sm text-ink-soft">
                  {level.descriptor}
                  <span className="text-ink-muted"> · {level.stage}</span>
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
};
