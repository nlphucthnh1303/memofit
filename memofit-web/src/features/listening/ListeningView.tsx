import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Crown,
  Headphones,
  Image as ImageIcon,
  Lock,
  PaperPlaneRight,
  SpeakerHigh,
  Stop,
  XCircle
} from '@phosphor-icons/react';
import { toeicService, type ToeicExercise, type PracticeSubmitResult } from '../../services/toeicService';
import { useSpeech } from '../../hooks/useSpeech';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Input } from '../../components/ui/input';
import { PageHeader } from '../../components/layout/PageHeader';
import { AudioPlayer } from '../../components/ui/AudioPlayer';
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
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { formatAccessTier, formatPartLabel, formatQuestionType } from '../../lib/toeicLabels';
import {
  groupPracticeDecks,
  isOptionCorrectAnswer,
  submitDeckBatch,
  type PracticeDeck
} from '../../lib/practiceDecks';

interface ListeningViewProps {
  onOpenPayment?: () => void;
}

interface ListeningGroup {
  key: string;
  audioUrl: string | null;
  items: { item: ToeicExercise; number: number }[];
}

const PART_FILTERS = partFilters.listening;
const PLAYBACK_RATES = partFilters.playbackRates;
const getDeckTier = (deck: PracticeDeck) => deck.accessTier;

type DeckMode = 'PRACTICE' | 'RESULT' | 'REVIEW';
type ReviewFilter = 'ALL' | 'CORRECT' | 'WRONG';

export const ListeningView: React.FC<ListeningViewProps> = ({ onOpenPayment }) => {
  const { refreshStreak } = useGameStore();
  const { showToast } = useToast();
  const { isSpeaking, speak, stopSpeaking } = useSpeech();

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
  const [speed, setSpeed] = useState<number>(1);
  const [answersMap, setAnswersMap] = useState<Record<number, string>>({});
  const [gapAnswersMap, setGapAnswersMap] = useState<Record<number, string[]>>({});
  const [resultsMap, setResultsMap] = useState<Record<number, PracticeSubmitResult>>({});
  const [isSubmittingDeck, setIsSubmittingDeck] = useState(false);

  const loadExercises = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await toeicService.getPractice({
        skill: 'LISTENING',
        part: partFilter
      });
      setExercises(data.items);
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải bài luyện nghe TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [partFilter]);

  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  const partExercises = useMemo(
    () => exercises.filter((item) => (item.toeic_part || 'PART_1') === partFilter),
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
    stopSpeaking();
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
    stopSpeaking();
    if (deck.isLocked && onOpenPayment) {
      onOpenPayment();
      return;
    }
    setSelectedDeckId(deck.id);
    setReviewFilter('ALL');
    setDeckMode(submittedDecks[deck.id] ? 'RESULT' : 'PRACTICE');
  };

  const handlePlayAudio = (item: ToeicExercise) => {
    const scriptToRead =
      item.transcript ||
      (Array.isArray(item.options) && item.toeic_part === 'PART_1'
        ? item.options.join('. ')
        : item.question_text);
    speak(scriptToRead, speed);
  };

  const isQuestionAnswered = (item: ToeicExercise) => {
    if (item.question_type === 'GAP_FILL_AUDIO') {
      const arr = gapAnswersMap[item.id] || [];
      return arr.some((v) => String(v || '').trim().length > 0);
    }
    return Boolean(answersMap[item.id]);
  };

  const handleSubmitDeck = async () => {
    if (!activeDeck) return;
    setIsSubmittingDeck(true);
    try {
      const batchResults = await submitDeckBatch(
        activeDeck.items,
        (item) =>
          item.question_type === 'GAP_FILL_AUDIO'
            ? gapAnswersMap[item.id] || []
            : answersMap[item.id] || '',
        45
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
      showToast(apiError?.message || 'Không thể nộp bài nghe', 'error');
    } finally {
      setIsSubmittingDeck(false);
    }
  };

  const handleRetryDeck = () => {
    if (!activeDeck) return;
    stopSpeaking();
    const ids = new Set(activeDeck.items.map((q) => q.id));
    setAnswersMap((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setGapAnswersMap((prev) => {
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
    () => deckUnlockedItems.filter((item) => isQuestionAnswered(item)).length,
    [deckUnlockedItems, answersMap, gapAnswersMap]
  );

  const deckCorrectCount = useMemo(
    () => deckUnlockedItems.filter((item) => resultsMap[item.id]?.isCorrect).length,
    [deckUnlockedItems, resultsMap]
  );

  const deckWrongCount = Math.max(0, deckUnlockedItems.length - deckCorrectCount);

  const groupedVisible = useMemo(() => {
    const groups: ListeningGroup[] = [];
    const byKey = new Map<string, ListeningGroup>();

    activeExercises.forEach((item, idx) => {
      if (deckMode === 'REVIEW' && !item.isLocked) {
        const res = resultsMap[item.id];
        if (reviewFilter === 'CORRECT' && !res?.isCorrect) return;
        if (reviewFilter === 'WRONG' && res?.isCorrect) return;
      }
      const audioSrc = resolveAssetUrl(item.audio_url);
      const key = audioSrc ? `audio-${audioSrc}` : `item-${item.id}`;
      let group = byKey.get(key);
      if (!group) {
        group = { key, audioUrl: audioSrc, items: [] };
        byKey.set(key, group);
        groups.push(group);
      }
      group.items.push({ item, number: idx + 1 });
    });

    return { groups };
  }, [activeExercises, deckMode, reviewFilter, resultsMap]);

  const solvedCount = useMemo(
    () => partExercises.filter((item) => resultsMap[item.id]?.isCorrect).length,
    [partExercises, resultsMap]
  );

  const answeredCount = useMemo(
    () => partExercises.filter((item) => Boolean(resultsMap[item.id])).length,
    [partExercises, resultsMap]
  );

  const renderQuestionItem = (item: ToeicExercise, questionNumber: number, hasSharedAudio: boolean) => {
    if (item.isLocked) {
      return (
        <div
          key={item.id}
          data-testid={`listening-question-${item.id}`}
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
    const imageSrc = resolveAssetUrl(item.image_url);
    const audioSrc = resolveAssetUrl(item.audio_url);
    const isReview = deckMode === 'REVIEW' && Boolean(result);
    const userChoice = answersMap[item.id] || '';

    return (
      <div
        key={item.id}
        data-testid={`listening-question-${item.id}`}
        className="flex flex-col gap-4 pb-6 last:pb-0 border-b last:border-b-0 border-line"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="brand" size="sm">Câu {questionNumber}</Badge>
            <Badge variant="outline" size="sm">{formatQuestionType(item.question_type)}</Badge>
            {isReview && (
              <Badge variant={result.isCorrect ? 'success' : 'danger'} size="sm">
                {result.isCorrect
                  ? 'Đúng'
                  : userChoice || (gapAnswersMap[item.id] || []).some((v) => v.trim())
                    ? 'Sai'
                    : 'Chưa trả lời'}
              </Badge>
            )}
          </div>
          {item.cefr_level && <Badge variant="secondary" size="sm">{item.cefr_level}</Badge>}
        </div>

        <h3 className="font-heading text-base font-extrabold text-ink leading-snug m-0">
          {item.question_text}
        </h3>

        <div className={cn('grid gap-5', imageSrc ? 'grid-cols-1 lg:grid-cols-12 items-start' : 'grid-cols-1')}>
          {imageSrc && (
            <div className="lg:col-span-5 rounded-2xl border border-line bg-sunken overflow-hidden">
              <img
                src={imageSrc}
                alt={item.question_text}
                loading="lazy"
                className="w-full h-auto block"
              />
            </div>
          )}

          <div className={cn('flex flex-col gap-4', imageSrc ? 'lg:col-span-7' : '')}>
            {!hasSharedAudio && !audioSrc && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-sunken p-3">
                <Button
                  variant="brand"
                  size="sm"
                  onClick={() => (isSpeaking ? stopSpeaking() : handlePlayAudio(item))}
                >
                  {isSpeaking ? <Stop data-icon="inline-start" /> : <SpeakerHigh data-icon="inline-start" />}
                  <span>{isSpeaking ? 'Dừng phát' : 'Phát audio câu hỏi'}</span>
                </Button>
                <span className="text-xs font-semibold text-ink-muted tabular-nums">Tốc độ {speed}x</span>
              </div>
            )}

            {item.question_type === 'GAP_FILL_AUDIO' && (
              <div className="flex flex-col gap-3">
                {item.metadata?.templateSentence && (
                  <p className="rounded-xl bg-brand-soft/60 border border-brand-line p-3 text-sm font-semibold text-ink">
                    {item.metadata.templateSentence}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(item.metadata?.answers || ['', '']).map((_, blankIdx) => {
                    const currentArr = gapAnswersMap[item.id] || [];
                    return (
                      <Input
                        key={blankIdx}
                        label={`Chỗ trống [${blankIdx + 1}]`}
                        placeholder={`Nhập từ nghe được ở vị trí ${blankIdx + 1}...`}
                        value={currentArr[blankIdx] || ''}
                        disabled={isReview}
                        onChange={(e) => {
                          const nextArr = [...currentArr];
                          nextArr[blankIdx] = e.target.value;
                          setGapAnswersMap((prev) => ({ ...prev, [item.id]: nextArr }));
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {Array.isArray(item.options) && item.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.options.map((opt) => {
                  const isSelected = userChoice === opt;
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
                        setAnswersMap((prev) => ({ ...prev, [item.id]: opt }));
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
                data-testid={`listening-explanation-${item.id}`}
                className={cn(
                  'rounded-xl border p-3.5 flex flex-col gap-2.5',
                  result.isCorrect
                    ? 'border-success-line bg-success-soft text-success-ink'
                    : 'border-danger-line bg-danger-soft text-danger-ink'
                )}
              >
                <div className="flex items-center gap-2 font-heading font-extrabold text-sm">
                  {result.isCorrect ? <CheckCircle className="size-4" /> : <XCircle className="size-4" />}
                  <span>
                    {result.isCorrect
                      ? 'Chính xác!'
                      : `Chưa đúng. Đáp án đúng: ${result.correctAnswer || ''}`}
                  </span>
                </div>

                {result.transcript && (
                  <div className="text-xs text-ink bg-surface/80 rounded-xl p-3 border border-line">
                    <span className="font-bold">Lời thoại: </span>
                    <span>{result.transcript}</span>
                  </div>
                )}

                {result.explanation && (
                  <div className="text-xs leading-relaxed whitespace-pre-line">
                    <span className="font-bold">Giải thích: </span>
                    <span>{result.explanation}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8" data-testid="listening-view">
      <PageHeader
        title="Luyện nghe TOEIC"
        description="Chọn đề luyện nghe theo từng Part, hỗ trợ điều chỉnh tốc độ phát."
        actions={
          <span className="text-sm font-bold text-ink-soft tabular-nums">
            Đã làm {answeredCount}/{partExercises.length} · Đúng {solvedCount}
          </span>
        }
      />

      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs value={partFilter} onValueChange={handlePartChange} className="min-w-0">
            <TabsList>
              {PART_FILTERS.map((f) => (
                <TabsTrigger key={f.id} value={f.id}>
                  {f.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {activeDeck && (
            <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label="Tốc độ đọc">
              <span className="text-xs font-bold text-ink-muted">Tốc độ đọc</span>
              {PLAYBACK_RATES.map((rate) => (
                <Button
                  key={rate}
                  size="xs"
                  variant={speed === rate ? 'soft' : 'ghost'}
                  aria-pressed={speed === rate}
                  onClick={() => setSpeed(rate)}
                >
                  {rate}x
                </Button>
              ))}
            </div>
          )}
        </div>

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
          <ErrorAlert title="Lỗi tải bài nghe" message={loadError} onRetry={loadExercises} />
        ) : decks.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-ink-muted">
              Chưa có bài nghe cho {formatPartLabel(partFilter)}.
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
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" data-testid="listening-card-list">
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
                      data-testid={`listening-card-${deck.id}`}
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
                              <Badge variant="success" size="sm" data-testid={`listening-done-${deck.id}`}>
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

                        <div className="flex items-center gap-3 text-xs font-semibold text-ink-muted tabular-nums flex-wrap">
                          {deck.hasAudio && (
                            <span className="inline-flex items-center gap-1">
                              <Headphones className="size-3.5" />
                              Có audio
                            </span>
                          )}
                          {deck.hasImage && (
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="size-3.5" />
                              Có tranh
                            </span>
                          )}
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
                                : 'Luyện nghe ngay'}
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
            onBackToList={() => {
              stopSpeaking();
              setSelectedDeckId(null);
            }}
          />
        ) : (
          <div className="flex flex-col gap-5" data-testid="listening-practice-view">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {deckMode === 'REVIEW' && (
                  <Button variant="soft" size="sm" onClick={() => setDeckMode('RESULT')}>
                    <ArrowLeft data-icon="inline-start" />
                    <span>Kết quả</span>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    stopSpeaking();
                    setSelectedDeckId(null);
                  }}
                >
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

            {groupedVisible.groups.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-ink-muted">
                  Không có câu hỏi nào khớp bộ lọc đã chọn.
                </CardContent>
              </Card>
            ) : (
              groupedVisible.groups.map((group) => {
                const allLocked = group.items.every((entry) => entry.item.isLocked);
                if (allLocked) {
                  const firstNumber = group.items[0]?.number || 1;
                  const lastNumber = group.items[group.items.length - 1]?.number || firstNumber;
                  return (
                    <Card key={group.key} className="border-accent-edge/40 bg-accent-soft/40">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <Badge variant="accent" size="sm">PRO · {formatPartLabel(partFilter)}</Badge>
                          <Lock className="size-4 text-accent" />
                        </div>
                        <CardTitle className="mt-1 flex items-center gap-2">
                          <Crown className="size-5 text-accent" />
                          <span>
                            {firstNumber === lastNumber
                              ? `Câu ${firstNumber} thuộc gói PRO`
                              : `Nhóm câu ${firstNumber}–${lastNumber} thuộc gói PRO`}
                          </span>
                        </CardTitle>
                        <CardDescription>Nâng cấp PRO để mở khóa toàn bộ bài nghe thực tế.</CardDescription>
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
                    {group.audioUrl && (
                      <CardHeader className="border-b border-line bg-sunken/70 pb-4">
                        <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                          <Badge variant="brand" size="sm">
                            {formatPartLabel(partFilter)} · Câu {group.items[0].number}
                            {group.items.length > 1 ? `–${group.items[group.items.length - 1].number}` : ''}
                          </Badge>
                        </div>
                        <AudioPlayer src={group.audioUrl} label="Audio bài nghe" playbackRate={speed} />
                      </CardHeader>
                    )}
                    <CardContent className="pt-6 flex flex-col gap-6">
                      {group.items.map(({ item, number }) =>
                        renderQuestionItem(item, number, Boolean(group.audioUrl))
                      )}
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
    </div>
  );
};
