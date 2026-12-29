import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Crown,
  Eye,
  Lock,
  MagnifyingGlass,
  Question,
  X
} from '@phosphor-icons/react';
import {
  examService,
  type ExamDetail,
  type ExamResultData,
  type ExamSummary
} from '../../services/examService';
import { type ApiError } from '../../services/apiClient';
import { ExamIntroView } from './ExamIntroView';
import { ExamRunnerView } from './ExamRunnerView';
import { ExamResultView } from './ExamResultView';
import { ExamReviewView } from './ExamReviewView';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useToast } from '../../components/feedback/ToastContainer';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { PageHeader } from '../../components/layout/PageHeader';
import {
  DECK_PAGE_SIZE,
  DeckPagination,
  DeckTierFilterBar,
  type TierCounts,
  type TierFilter
} from '../../components/toeic/DeckFilterAndPagination';
import { useGameStore } from '../../stores/gameStore';
import { useAuthStore } from '../../stores/authStore';
import { formatPartLabel } from '../../lib/toeicLabels';
import { cn } from 'cn';
import {
  EXAM_CATEGORY_FILTERS,
  clearExamDraft,
  loadExamDraft,
  type ExamDraftState
} from './examHelpers';

interface ExamViewProps {
  onOpenPayment?: () => void;
}

const STAFF_OR_PRO_ROLES = new Set(['PRO_USER', 'ADMIN', 'SUPER_ADMIN', 'MODERATOR']);

export const ExamView: React.FC<ExamViewProps> = ({ onOpenPayment }) => {
  const { setActiveTab, isPro } = useGameStore();
  const { user } = useAuthStore();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<TierFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [tierCounts, setTierCounts] = useState<TierCounts>({ ALL: 0, FREE: 0, PRO: 0 });

  const [selectedExamDetail, setSelectedExamDetail] = useState<ExamDetail | null>(null);
  const [examState, setExamState] = useState<'LIST' | 'INTRO' | 'RUNNING' | 'RESULT' | 'REVIEW'>('LIST');
  const [activeDraft, setActiveDraft] = useState<ExamDraftState | null>(null);
  const [examResult, setExamResult] = useState<ExamResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openingExamId, setOpeningExamId] = useState<number | null>(null);

  const hasProAccess = useMemo(() => {
    const role = String(user?.role || '').toUpperCase();
    return Boolean(isPro || STAFF_OR_PRO_ROLES.has(role));
  }, [isPro, user?.role]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchExams = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await examService.getExams({
        page,
        limit: DECK_PAGE_SIZE,
        search: searchQuery || undefined,
        exam_type: categoryFilter === 'FULL_MOCK' ? 'FULL_MOCK' : undefined,
        toeic_part: categoryFilter.startsWith('PART_') ? categoryFilter : undefined,
        access_tier: tierFilter === 'ALL' ? undefined : tierFilter
      });
      setExams(res.items);
      setTotalItems(res.meta.total);
      setTotalPages(Math.max(1, res.meta.totalPages));
      if (res.meta.tier_counts) {
        setTierCounts(res.meta.tier_counts);
      } else {
        const free = res.items.filter((e) => e.access_tier !== 'PRO').length;
        const pro = res.items.filter((e) => e.access_tier === 'PRO').length;
        setTierCounts({ ALL: res.meta.total, FREE: free, PRO: pro });
      }
    } catch (err) {
      const apiError = err as ApiError;
      setExams([]);
      setLoadError(apiError?.message || 'Không thể tải danh sách đề thi TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [page, searchQuery, categoryFilter, tierFilter]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const openExamIntro = async (examId: number) => {
    setOpeningExamId(examId);
    try {
      const detail = await examService.getExam(examId);
      setSelectedExamDetail(detail);
      setActiveDraft(loadExamDraft(user?.id, detail.id));
      setExamState('INTRO');
    } catch (err) {
      const apiError = err as ApiError;
      setSelectedExamDetail(null);
      if (apiError?.status === 403 && onOpenPayment) {
        onOpenPayment();
      } else {
        showToast(apiError?.message || 'Không thể mở bài kiểm tra', 'error');
      }
    } finally {
      setOpeningExamId(null);
    }
  };

  const handleCardAction = (exam: ExamSummary) => {
    const isLocked = exam.access_tier === 'PRO' && !hasProAccess;
    if (isLocked) {
      if (onOpenPayment) {
        onOpenPayment();
      } else {
        showToast('Đề thi này thuộc gói PRO. Vui lòng nâng cấp để mở khóa.', 'info');
      }
      return;
    }
    openExamIntro(exam.id);
  };

  const handleViewLatestAttempt = async (event: React.MouseEvent, exam: ExamSummary) => {
    event.stopPropagation();
    if (!exam.latest_attempt?.session_id) return;
    setOpeningExamId(exam.id);
    try {
      const reviewData = await examService.getExamSessionReview(exam.id, exam.latest_attempt.session_id);
      setExamResult(reviewData);
      setExamState('RESULT');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể tải kết quả bài thi trước', 'error');
    } finally {
      setOpeningExamId(null);
    }
  };

  const handleCategoryChange = (nextCategory: string) => {
    setCategoryFilter(nextCategory);
    setPage(1);
  };

  const handleTierChange = (nextTier: TierFilter) => {
    setTierFilter(nextTier);
    setPage(1);
  };

  if (examState === 'INTRO' && selectedExamDetail) {
    return (
      <ExamIntroView
        exam={selectedExamDetail}
        savedDraft={activeDraft}
        onStartFresh={() => {
          clearExamDraft(user?.id, selectedExamDetail.id);
          setActiveDraft(null);
          setExamState('RUNNING');
        }}
        onResumeDraft={activeDraft ? () => setExamState('RUNNING') : undefined}
        onBack={() => setExamState('LIST')}
      />
    );
  }

  if (examState === 'RUNNING' && selectedExamDetail) {
    return (
      <ExamRunnerView
        exam={selectedExamDetail}
        userId={user?.id}
        initialDraft={activeDraft}
        onSubmit={(res) => {
          setExamResult(res);
          setActiveDraft(null);
          setExamState('RESULT');
          fetchExams();
        }}
        onExit={() => {
          setActiveDraft(loadExamDraft(user?.id, selectedExamDetail.id));
          setExamState('LIST');
        }}
      />
    );
  }

  if (examState === 'RESULT' && examResult) {
    return (
      <ExamResultView
        result={examResult}
        onReviewAnswers={() => setExamState('REVIEW')}
        onRetryExam={() => openExamIntro(examResult.exam_id)}
        onBackToList={() => setExamState('LIST')}
        onExploreRoadmap={() => {
          setActiveTab('foundation');
          setExamState('LIST');
        }}
      />
    );
  }

  if (examState === 'REVIEW' && examResult) {
    return (
      <ExamReviewView
        result={examResult}
        onBackToResult={() => setExamState('RESULT')}
        onBackToList={() => setExamState('LIST')}
        onRetryExam={() => openExamIntro(examResult.exam_id)}
      />
    );
  }

  return (
    <div className="w-full flex flex-col gap-6" data-testid="exam-view">
      <PageHeader
        title="Kho đề thi TOEIC"
        description="Luyện đề TOEIC theo từng Part hoặc thi thử tổng hợp với đầy đủ audio, tranh, đoạn đọc và giải thích chi tiết."
        actions={
          <span className="text-sm font-bold text-ink-soft tabular-nums">
            {tierCounts.ALL} đề thi
          </span>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs value={categoryFilter} onValueChange={handleCategoryChange} className="min-w-0 overflow-x-auto">
            <TabsList>
              {EXAM_CATEGORY_FILTERS.map((item) => (
                <TabsTrigger key={item.id} value={item.id}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative w-full lg:w-72 shrink-0">
            <MagnifyingGlass className="size-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Tìm tên đề thi..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 pr-8"
              data-testid="exam-search-input"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Xóa tìm kiếm"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <DeckTierFilterBar value={tierFilter} onChange={handleTierChange} counts={tierCounts} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorAlert title="Không thể tải danh sách đề thi" message={loadError} onRetry={fetchExams} />
      ) : exams.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <EmptyState
              icon={<Question className="size-6" />}
              title="Không tìm thấy đề thi phù hợp"
              description="Thử chọn bộ lọc Part khác hoặc xóa từ khóa tìm kiếm."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" data-testid="exam-card-list">
            {exams.map((exam) => {
              const isLocked = exam.access_tier === 'PRO' && !hasProAccess;
              const isOpening = openingExamId === exam.id;
              const attempt = exam.latest_attempt;
              const partTag =
                exam.exam_type === 'FULL_MOCK'
                  ? 'Thi thử'
                  : formatPartLabel(exam.toeic_part) || 'Bài thi';
              const questionCount = exam.linked_questions_count || exam.total_questions;

              return (
                <Card
                  key={exam.id}
                  data-testid={`exam-card-${exam.id}`}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-5 h-full hover:border-line-strong transition-colors',
                    attempt && !isLocked && 'border-success-line/60'
                  )}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-brand-ink">{partTag}</span>
                        {exam.access_tier === 'PRO' && (
                          <Badge variant="pro" size="sm">PRO</Badge>
                        )}
                        {!isLocked && attempt && (
                          <Badge variant="success" size="sm">
                            Đã làm · {attempt.score_percent}%
                          </Badge>
                        )}
                      </div>
                      {isLocked ? (
                        <Lock className="size-4 text-accent shrink-0" />
                      ) : attempt ? (
                        <span className="text-xs font-extrabold text-success-ink tabular-nums shrink-0">
                          {attempt.correct_count}/{attempt.total_questions}
                        </span>
                      ) : null}
                    </div>

                    <div>
                      <h2 className="font-heading text-base font-extrabold text-ink leading-snug line-clamp-2 m-0">
                        {exam.title}
                      </h2>
                      {exam.description && (
                        <p className="mt-1 text-xs text-ink-soft leading-relaxed line-clamp-2 m-0">
                          {exam.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs font-bold text-ink-muted tabular-nums flex-wrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        {exam.time_limit_minutes} phút
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Question className="size-3.5" />
                        {questionCount} câu hỏi
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                    {isLocked ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="accent"
                        fullWidth
                        onClick={() => handleCardAction(exam)}
                      >
                        <Crown data-icon="inline-start" />
                        <span>Mở khóa gói PRO</span>
                      </Button>
                    ) : attempt ? (
                      <div className="flex items-center gap-2 w-full">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          disabled={isOpening}
                          onClick={(event) => handleViewLatestAttempt(event, exam)}
                        >
                          <Eye data-icon="inline-start" />
                          <span>Xem kết quả</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="brand"
                          className="flex-1"
                          isLoading={isOpening}
                          onClick={() => handleCardAction(exam)}
                        >
                          <span>Làm lại</span>
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        fullWidth
                        isLoading={isOpening}
                        onClick={() => handleCardAction(exam)}
                      >
                        <span>{isOpening ? 'Đang tải đề...' : 'Xem thông tin & vào thi'}</span>
                        {!isOpening && <ArrowRight data-icon="inline-end" />}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <DeckPagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={DECK_PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};
