import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Crown,
  FileText,
  Lock,
  PaperPlaneRight,
  XCircle
} from '@phosphor-icons/react';
import { toeicService, type ToeicExercise, type PracticeSubmitResult } from '../../services/toeicService';
import { learningService } from '../../services/learningService';
import { AiTutorDrawer, type AiTutorFeedback } from '../lesson/AiTutorDrawer';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';
import { PageHeader } from '../../components/layout/PageHeader';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { PracticeDeckResultView } from '../../components/toeic/PracticeDeckResultView';
import {
  DECK_PAGE_SIZE,
  DeckPagination,
  DeckTierFilterBar,
  useFilteredPaginatedDecks,
  type TierFilter
} from '../../components/toeic/DeckFilterAndPagination';
import partFilters from '../../content/partFilters.json';
import { formatAccessTier, formatPartLabel, formatQuestionType } from '../../lib/toeicLabels';
import {
  groupPracticeDecks,
  isOptionCorrectAnswer,
  submitDeckBatch,
  type PracticeDeck
} from '../../lib/practiceDecks';

interface ReadingViewProps {
  onOpenPayment?: () => void;
}

interface ReadingGroup {
  key: string;
  passage: ToeicExercise['passage'] | null;
  items: { item: ToeicExercise; number: number }[];
}

const PART_FILTERS = partFilters.reading;
const getDeckTier = (deck: PracticeDeck) => deck.accessTier;

type DeckMode = 'PRACTICE' | 'RESULT' | 'REVIEW';
type ReviewFilter = 'ALL' | 'CORRECT' | 'WRONG';

export const ReadingView: React.FC<ReadingViewProps> = ({ onOpenPayment }) => {
  const { refreshStreak } = useGameStore();
  const { showToast } = useToast();

  const [partFilter, setPartFilter] = useState<string>(PART_FILTERS[0].id);
  const [tierFilter, setTierFilter] = useState<TierFilter>('ALL');
  const [page, setPage] = useState(1);
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [deckMode, setDeckMode] = useState<DeckMode>('PRACTICE');
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('ALL');
  const [submittedDecks, setSubmittedDecks] = useState<Record<string, boolean>>({});
  const [exercises, setExercises] = useState<ToeicExercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedMap, setSelectedMap] = useState<Record<number, string>>({});
  const [resultsMap, setResultsMap] = useState<Record<number, PracticeSubmitResult>>({});
  const [isSubmittingDeck, setIsSubmittingDeck] = useState(false);

  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorFeedback, setTutorFeedback] = useState<AiTutorFeedback | null>(null);
  const [tutorTarget, setTutorTarget] = useState<{
    question: ToeicExercise;
    userAnswer: string;
    correctAnswer: string;
  } | null>(null);

  const loadExercises = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await toeicService.getPractice({
        skill: 'READING',
        part: partFilter
      });
      setExercises(data.items);
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải bài luyện đọc TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [partFilter]);

  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  const partExercises = useMemo(
    () => exercises.filter((item) => (item.toeic_part || 'PART_5') === partFilter),
    [exercises, partFilter]
  );

  const decks = useMemo(
    () => groupPracticeDecks(partExercises, partFilter),
    [partExercises, partFilter]
  );

  const {
    counts: tierCounts,
    filteredItems: filteredDecks,
    paginatedItems: paginatedDecks,
    safePage,
    totalPages,
    startIndex
  } = useFilteredPaginatedDecks(decks, getDeckTier, tierFilter, page, DECK_PAGE_SIZE);

  const selectedDeckIndex = useMemo(
    () => (selectedDeckId !== null ? decks.findIndex((d) => d.id === selectedDeckId) : -1),
    [decks, selectedDeckId]
  );

  const activeDeck = selectedDeckIndex >= 0 ? decks[selectedDeckIndex] : null;
  const activeExercises = activeDeck ? activeDeck.items : [];

  const handlePartChange = (nextPart: string) => {
    setPartFilter(nextPart);
    setPage(1);
    setSelectedDeckId(null);
    setDeckMode('PRACTICE');
    setReviewFilter('ALL');
  };

  const handleTierChange = (nextTier: TierFilter) => {
    setTierFilter(nextTier);
    setPage(1);
  };

  const handleSelectDeck = (deck: PracticeDeck) => {
    if (deck.isLocked && onOpenPayment) {
      onOpenPayment();
      return;
    }
    setSelectedDeckId(deck.id);
    setReviewFilter('ALL');
    setDeckMode(submittedDecks[deck.id] ? 'RESULT' : 'PRACTICE');
  };

  const handleSubmitDeck = async () => {
    if (!activeDeck) return;
    setIsSubmittingDeck(true);
    try {
      const batchResults = await submitDeckBatch(
        activeDeck.items,
        (item) => selectedMap[item.id] || '',
        40
      );
      setResultsMap((prev) => ({ ...prev, ...batchResults }));
      setExercises((prev) =>
        prev.map((q) =>
          batchResults[q.id]
            ? { ...q, isAttempted: true, lastIsCorrect: batchResults[q.id].isCorrect }
            : q
        )
      );
      setSubmittedDecks((prev) => ({ ...prev, [activeDeck.id]: true }));
      setReviewFilter('ALL');
      setDeckMode('RESULT');
      if (Object.values(batchResults).some((r) => r.isCorrect)) {
        refreshStreak().catch(() => {});
      }
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể nộp bài đọc hiểu', 'error');
    } finally {
      setIsSubmittingDeck(false);
    }
  };

  const handleRetryDeck = () => {
    if (!activeDeck) return;
    const ids = new Set(activeDeck.items.map((q) => q.id));
    setSelectedMap((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setResultsMap((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setSubmittedDecks((prev) => ({ ...prev, [activeDeck.id]: false }));
    setReviewFilter('ALL');
    setDeckMode('PRACTICE');
  };

  const deckUnlockedItems = useMemo(
    () => activeExercises.filter((item) => !item.isLocked),
    [activeExercises]
  );

  const deckSelectedCount = useMemo(
    () => deckUnlockedItems.filter((item) => Boolean(selectedMap[item.id])).length,
    [deckUnlockedItems, selectedMap]
  );

  const deckCorrectCount = useMemo(
    () => deckUnlockedItems.filter((item) => resultsMap[item.id]?.isCorrect).length,
    [deckUnlockedItems, resultsMap]
  );

  const deckWrongCount = Math.max(0, deckUnlockedItems.length - deckCorrectCount);

  const openSocraticTutor = async (item: ToeicExercise, mode: 'SOCRATIC' | 'EXPLAIN' = 'SOCRATIC') => {
    const result = resultsMap[item.id];
    const userAnswer = selectedMap[item.id] || '';
    const correctAnswer = result?.correctAnswer || '';
    setTutorTarget({ question: item, userAnswer, correctAnswer });
    setTutorOpen(true);
    setTutorLoading(true);
    try {
      const feedback = await learningService.analyzeError({
        questionText: item.question_text,
        userAnswer,
        correctAnswer,
        passageContent: item.passage?.content || result?.passageContent || null,
        mode,
        hintLevel: mode === 'EXPLAIN' ? 2 : 1,
        questionId: item.id
      });
      setTutorFeedback(feedback);
    } catch (err) {
      const apiError = err as ApiError;
      setTutorFeedback({
        explanation: apiError?.message || 'Gia sư AI đang tạm gián đoạn. Hãy thử lại sau.',
        revealAnswer: mode === 'EXPLAIN'
      });
    } finally {
      setTutorLoading(false);
    }
  };

  const groupedVisible = useMemo(() => {
    const visible: ReadingGroup[] = [];
    const byKey = new Map<string, ReadingGroup>();
    activeExercises.forEach((item, idx) => {
      if (deckMode === 'REVIEW' && !item.isLocked) {
        const res = resultsMap[item.id];
        if (reviewFilter === 'CORRECT' && !res?.isCorrect) return;
        if (reviewFilter === 'WRONG' && res?.isCorrect) return;
      }
      const key = item.passage?.id ? `passage-${item.passage.id}` : `q-${item.id}`;
      let group = byKey.get(key);
      if (!group) {
        group = { key, passage: item.passage || null, items: [] };
        byKey.set(key, group);
        visible.push(group);
      }
      group.items.push({ item, number: idx + 1 });
    });

    return { visible };
  }, [activeExercises, deckMode, reviewFilter, resultsMap]);

  const correctCount = useMemo(
    () => partExercises.filter((item) => resultsMap[item.id]?.isCorrect).length,
    [partExercises, resultsMap]
  );

  const answeredCount = useMemo(
    () => partExercises.filter((item) => Boolean(resultsMap[item.id])).length,
    [partExercises, resultsMap]
  );

  const renderQuestionBlock = (item: ToeicExercise, questionNumber: number) => {
    if (item.isLocked) {
      return (
        <div
          key={item.id}
          data-testid={`reading-question-${item.id}`}
          className="rounded-2xl border border-accent-edge/40 bg-accent-soft/40 p-4 flex items-center justify-between gap-3 flex-wrap"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="size-4 text-accent shrink-0" />
            <span className="text-sm font-bold text-ink truncate">
              Câu {questionNumber}: Nội dung gói PRO
            </span>
          </div>
          {onOpenPayment && (
            <Button variant="accent" size="xs" onClick={onOpenPayment}>
              <Crown data-icon="inline-start" />
              <span>Mở khóa PRO</span>
            </Button>
          )}
        </div>
      );
    }

    const result = resultsMap[item.id];
    const selected = selectedMap[item.id] || '';
    const isReview = deckMode === 'REVIEW' && Boolean(result);

    return (
      <div
        key={item.id}
        data-testid={`reading-question-${item.id}`}
        className="flex flex-col gap-3 pb-5 last:pb-0 border-b last:border-b-0 border-line"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="brand" size="sm">Câu {questionNumber}</Badge>
            <Badge variant="outline" size="sm">{formatQuestionType(item.question_type)}</Badge>
            {isReview && (
              <Badge variant={result.isCorrect ? 'success' : 'danger'} size="sm">
                {result.isCorrect ? 'Đúng' : selected ? 'Sai' : 'Chưa trả lời'}
              </Badge>
            )}
            {item.grammar_point && (
              <span className="text-xs font-semibold text-ink-muted">{item.grammar_point}</span>
            )}
          </div>
          {item.cefr_level && <Badge variant="secondary" size="sm">{item.cefr_level}</Badge>}
        </div>

        <h2 className="font-heading text-base font-extrabold text-ink leading-snug m-0">
          {item.question_text}
        </h2>

        {Array.isArray(item.options) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {item.options.map((opt) => {
              const isSelected = selected === opt;
              const isCorrectOpt = isReview && isOptionCorrectAnswer(opt, result?.correctAnswer);
              const isWrongSelected = isReview && isSelected && !result?.isCorrect;

              return (
                <Button
                  key={opt}
                  variant={!isReview && isSelected ? 'soft' : 'outline'}
                  className={cn(
                    'justify-between h-auto py-2.5 px-3.5 text-left whitespace-normal font-sans font-semibold tracking-normal',
                    isReview && 'pointer-events-none',
                    isCorrectOpt && 'border-success-line bg-success-soft text-success-ink',
                    isWrongSelected && 'border-danger-line bg-danger-soft text-danger-ink'
                  )}
                  disabled={isSubmittingDeck}
                  aria-disabled={isReview || undefined}
                  onClick={() => {
                    if (isReview) return;
                    setSelectedMap((prev) => ({ ...prev, [item.id]: opt }));
                  }}
                >
                  <span>{opt}</span>
                  {isCorrectOpt && <CheckCircle className="size-4 shrink-0" weight="fill" />}
                  {isWrongSelected && <XCircle className="size-4 shrink-0" weight="fill" />}
                </Button>
              );
            })}
          </div>
        )}

        {isReview && (
          <div
            data-testid={`reading-explanation-${item.id}`}
            className={cn(
              'rounded-xl border p-3.5 flex flex-col gap-2',
              result.isCorrect
                ? 'border-success-line bg-success-soft text-success-ink'
                : 'border-danger-line bg-danger-soft text-danger-ink'
            )}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 font-heading font-extrabold text-sm">
                {result.isCorrect ? <CheckCircle className="size-4" /> : <XCircle className="size-4" />}
                <span>
                  {result.isCorrect
                    ? 'Chính xác!'
                    : `Chưa đúng. Đáp án đúng: ${result.correctAnswer || ''}`}
                </span>
              </div>
              {!result.isCorrect && (
                <Button size="xs" variant="brand" onClick={() => openSocraticTutor(item, 'SOCRATIC')}>
                  <span>Hỏi gia sư AI</span>
                </Button>
              )}
            </div>
            {result.explanation && (
              <div className="text-xs leading-relaxed whitespace-pre-line">
                <span className="font-bold">Giải thích: </span>
                <span>{result.explanation}</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8" data-testid="reading-view">
      <PageHeader
        title="Luyện đọc TOEIC"
        description="Chọn đề luyện đọc theo từng Part và nhận gợi ý từng bước từ gia sư AI."
        actions={
          <span className="text-sm font-bold text-ink-soft tabular-nums">
            Đã làm {answeredCount}/{partExercises.length} · Đúng {correctCount}
          </span>
        }
      />

      <div className="flex flex-col gap-5">
        <Tabs value={partFilter} onValueChange={handlePartChange} className="min-w-0">
          <TabsList>
            {PART_FILTERS.map((f) => (
              <TabsTrigger key={f.id} value={f.id}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {!activeDeck && !isLoading && !loadError && (
          <DeckTierFilterBar value={tierFilter} onChange={handleTierChange} counts={tierCounts} />
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
        ) : loadError ? (
          <ErrorAlert title="Lỗi tải bài đọc TOEIC" message={loadError} onRetry={loadExercises} />
        ) : decks.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-ink-muted">
              Chưa có bài đọc cho {formatPartLabel(partFilter)}.
            </CardContent>
          </Card>
        ) : !activeDeck ? (
          filteredDecks.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Không có đề {tierFilter === 'PRO' ? 'PRO' : 'Miễn phí'} nào trong {formatPartLabel(partFilter)}.
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" data-testid="reading-card-list">
                {paginatedDecks.map((deck, idx) => {
                  const isDone = Boolean(submittedDecks[deck.id] || deck.isCompleted);
                  const hasPartialProgress = !isDone && deck.attemptedCount > 0;
                  const deckCorrect = submittedDecks[deck.id]
                    ? deck.items.filter((q) => resultsMap[q.id]?.isCorrect).length
                    : deck.correctCount;
                  return (
                    <ChoiceCard
                      key={deck.id}
                      onClick={() => handleSelectDeck(deck)}
                      data-testid={`reading-card-${deck.id}`}
                      className={cn(
                        'flex flex-col justify-between gap-4 p-5 h-full hover:border-primary/60 transition-colors',
                        isDone && 'border-success-line/60'
                      )}
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant="brand" size="sm">
                              Đề {startIndex + idx + 1} · {formatPartLabel(partFilter)}
                            </Badge>
                            <Badge variant={deck.accessTier === 'PRO' ? 'accent' : 'default'} size="sm">
                              {formatAccessTier(deck.accessTier)}
                            </Badge>
                            {!deck.isLocked && isDone && (
                              <Badge variant="success" size="sm" data-testid={`reading-done-${deck.id}`}>
                                Đã làm
                              </Badge>
                            )}
                            {!deck.isLocked && hasPartialProgress && (
                              <Badge variant="secondary" size="sm">
                                Đang làm {deck.attemptedCount}/{deck.unlockedCount}
                              </Badge>
                            )}
                          </div>
                          {deck.isLocked ? (
                            <Lock className="size-4 text-accent shrink-0" />
                          ) : isDone ? (
                            <span className="text-xs font-extrabold text-success-ink tabular-nums shrink-0">
                              {deckCorrect}/{deck.unlockedCount}
                            </span>
                          ) : null}
                        </div>

                        <div>
                          <h3 className="font-heading text-base font-extrabold text-ink leading-snug line-clamp-2 m-0">
                            {deck.title}
                          </h3>
                          <p className="mt-1 text-xs text-ink-soft leading-relaxed m-0">
                            {deck.items.length} câu hỏi
                            {deck.cefrLevel ? ` · CEFR ${deck.cefrLevel}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-line flex items-center justify-between text-xs font-extrabold text-brand-ink">
                        <span>
                          {deck.isLocked
                            ? 'Xem gói PRO'
                            : submittedDecks[deck.id]
                              ? 'Xem kết quả'
                              : isDone
                                ? 'Làm lại đề này'
                                : 'Luyện đọc ngay'}
                        </span>
                        <ArrowRight className="size-4" />
                      </div>
                    </ChoiceCard>
                  );
                })}
              </div>

              <DeckPagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredDecks.length}
                onPageChange={setPage}
              />
            </div>
          )
        ) : deckMode === 'RESULT' ? (
          <PracticeDeckResultView
            partLabel={formatPartLabel(partFilter)}
            deckTitle={activeDeck.title}
            totalQuestions={deckUnlockedItems.length}
            correctCount={deckCorrectCount}
            wrongCount={deckWrongCount}
            onReview={() => {
              setReviewFilter('ALL');
              setDeckMode('REVIEW');
            }}
            onRetry={handleRetryDeck}
            onBackToList={() => setSelectedDeckId(null)}
          />
        ) : (
          <div className="flex flex-col gap-5" data-testid="reading-practice-view">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {deckMode === 'REVIEW' && (
                  <Button variant="soft" size="sm" onClick={() => setDeckMode('RESULT')}>
                    <ArrowLeft data-icon="inline-start" />
                    <span>Kết quả</span>
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => setSelectedDeckId(null)}>
                  <ArrowLeft data-icon="inline-start" />
                  <span>Danh sách {formatPartLabel(partFilter)}</span>
                </Button>
              </div>

              {deckMode === 'REVIEW' ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="xs"
                    variant={reviewFilter === 'ALL' ? 'brand' : 'outline'}
                    onClick={() => setReviewFilter('ALL')}
                  >
                    Tất cả ({deckUnlockedItems.length})
                  </Button>
                  <Button
                    size="xs"
                    variant={reviewFilter === 'CORRECT' ? 'brand' : 'outline'}
                    onClick={() => setReviewFilter('CORRECT')}
                  >
                    Đúng ({deckCorrectCount})
                  </Button>
                  <Button
                    size="xs"
                    variant={reviewFilter === 'WRONG' ? 'brand' : 'outline'}
                    onClick={() => setReviewFilter('WRONG')}
                  >
                    Sai ({deckWrongCount})
                  </Button>
                  <Button variant="outline" size="xs" onClick={handleRetryDeck}>
                    <ArrowCounterClockwise data-icon="inline-start" />
                    <span>Làm lại</span>
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={selectedDeckIndex <= 0}
                    onClick={() => handleSelectDeck(decks[selectedDeckIndex - 1])}
                  >
                    <ArrowLeft data-icon="inline-start" />
                    <span>Đề trước</span>
                  </Button>
                  <span className="text-xs font-bold text-ink-muted tabular-nums">
                    {selectedDeckIndex + 1}/{decks.length}
                  </span>
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={selectedDeckIndex >= decks.length - 1}
                    onClick={() => handleSelectDeck(decks[selectedDeckIndex + 1])}
                  >
                    <span>Đề tiếp</span>
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>
              )}
            </div>

            {groupedVisible.visible.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-ink-muted">
                  Không có câu hỏi nào khớp bộ lọc đã chọn.
                </CardContent>
              </Card>
            ) : (
              groupedVisible.visible.map((group) => {
                const allLocked = group.items.every((entry) => entry.item.isLocked);
                if (allLocked && group.passage) {
                  return (
                    <Card key={group.key} className="border-accent-edge/40 bg-accent-soft/40">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <Badge variant="accent" size="sm">PRO · {formatPartLabel(partFilter)}</Badge>
                          <Lock className="size-4 text-accent" />
                        </div>
                        <CardTitle className="mt-1 flex items-center gap-2">
                          <Crown className="size-5 text-accent" />
                          <span>{group.passage.title} ({group.items.length} câu hỏi)</span>
                        </CardTitle>
                        <CardDescription>Đoạn đọc và bộ câu hỏi này thuộc gói PRO.</CardDescription>
                      </CardHeader>
                      {onOpenPayment && (
                        <CardContent>
                          <Button variant="accent" size="sm" onClick={onOpenPayment}>
                            <Crown data-icon="inline-start" />
                            <span>Mở khóa PRO</span>
                          </Button>
                        </CardContent>
                      )}
                    </Card>
                  );
                }

                return (
                  <Card key={group.key}>
                    <CardContent className="pt-6">
                      <div className={cn('grid gap-6', group.passage ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1')}>
                        {group.passage && (
                          <div className="lg:col-span-6 lg:sticky lg:top-20 self-start rounded-2xl border border-line bg-sunken p-4 flex flex-col gap-3 max-h-[75vh] overflow-y-auto">
                            <div className="flex items-center justify-between gap-2 text-brand-ink font-heading font-extrabold text-sm">
                              <div className="flex items-center gap-2">
                                <FileText className="size-4 shrink-0" />
                                <span>{group.passage.title}</span>
                              </div>
                              {group.passage.passage_type && group.passage.passage_type !== 'SINGLE' && (
                                <Badge variant="secondary" size="sm">
                                  {group.passage.passage_type === 'DOUBLE' ? 'Đoạn kép' : 'Đoạn ba'}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-ink whitespace-pre-line leading-relaxed">{group.passage.content}</p>
                            {Array.isArray(group.passage.sections) &&
                              group.passage.sections.map((sec, sIdx) => (
                                <div key={sIdx} className="pt-3 border-t border-line flex flex-col gap-1.5">
                                  {(sec.title || sec.label) && (
                                    <div className="text-xs font-extrabold text-brand-ink">
                                      {sec.label ? `${sec.label}: ` : ''}
                                      {sec.title || ''}
                                    </div>
                                  )}
                                  <p className="text-sm text-ink whitespace-pre-line leading-relaxed">{sec.content}</p>
                                </div>
                              ))}
                          </div>
                        )}

                        <div className={cn('flex flex-col gap-5', group.passage ? 'lg:col-span-6' : '')}>
                          {group.items.map(({ item, number }) => renderQuestionBlock(item, number))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}

            {deckMode === 'PRACTICE' && deckUnlockedItems.length > 0 && (
              <Card className="border-2 border-primary/25 bg-surface">
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-heading text-sm font-extrabold text-ink">
                      {activeDeck.title}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted tabular-nums">
                      Đã chọn {deckSelectedCount}/{deckUnlockedItems.length} câu hỏi
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    isLoading={isSubmittingDeck}
                    disabled={isSubmittingDeck}
                    onClick={handleSubmitDeck}
                    data-testid="submit-deck-button"
                  >
                    <PaperPlaneRight data-icon="inline-start" />
                    <span>Nộp bài ({deckSelectedCount}/{deckUnlockedItems.length})</span>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      <AiTutorDrawer
        isOpen={tutorOpen}
        userAnswer={tutorTarget?.userAnswer || ''}
        correctAnswer={tutorTarget?.correctAnswer || ''}
        feedback={tutorFeedback}
        isLoading={tutorLoading}
        onRequestFullExplain={tutorTarget ? () => openSocraticTutor(tutorTarget.question, 'EXPLAIN') : undefined}
        onContinue={() => setTutorOpen(false)}
      />
    </div>
  );
};
