import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  BookOpenText,
  Cards,
  CaretRight,
  CheckCircle,
  Crown,
  Image as ImageIcon,
  ListBullets,
  Lock,
  PencilSimpleLine,
  SpeakerHigh,
  Target,
  XCircle
} from '@phosphor-icons/react';
import {
  toeicService,
  type CefrLevelMeta,
  type FoundationUnit,
  type FoundationLesson,
  type ToeicExercise,
  type PracticeSubmitResult
} from '../../services/toeicService';
import { vocabularyService } from '../../services/vocabularyService';
import { srsService } from '../../services/srsService';
import { useSpeech } from '../../hooks/useSpeech';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Input } from '../../components/ui/input';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PageHeader } from '../../components/layout/PageHeader';
import { IconButton } from '../../components/ui/IconButton';
import { LinkButton } from '../../components/ui/LinkButton';
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { formatQuestionType } from '../../lib/toeicLabels';
import { FoundationUnitGrid } from './FoundationUnitGrid';
import { FoundationFlashcardDeck } from './FoundationFlashcardDeck';
import { getVocabStatusMeta } from './vocabStatusMeta';
import srsRatings from '../../content/srsRatings.json';

interface FoundationViewProps {
  onOpenPayment?: () => void;
}

const CEFR_CODES: CefrLevelMeta['level'][] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const FoundationView: React.FC<FoundationViewProps> = ({ onOpenPayment }) => {
  const { openWritingStudio, refreshStreak } = useGameStore();
  const { showToast } = useToast();
  const { speak } = useSpeech();

  const [units, setUnits] = useState<FoundationUnit[]>([]);
  const [cefrLevels, setCefrLevels] = useState<CefrLevelMeta[]>([]);
  const [activeCefr, setActiveCefr] = useState<CefrLevelMeta['level']>('A1');
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [lessonDetail, setLessonDetail] = useState<FoundationLesson | null>(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [isUnitFlashcardMode, setIsUnitFlashcardMode] = useState(false);
  const [subTab, setSubTab] = useState<'lessons' | 'grammar' | 'practice'>('lessons');
  const [vocabViewMode, setVocabViewMode] = useState<'FLASHCARD' | 'LIST'>('FLASHCARD');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [savedWordIds, setSavedWordIds] = useState<Set<number>>(new Set());
  const [savingWordId, setSavingWordId] = useState<number | null>(null);
  const [ratingVocabId, setRatingVocabId] = useState<number | null>(null);

  const [selectedTokensMap, setSelectedTokensMap] = useState<Record<number, string[]>>({});
  const [textAnswersMap, setTextAnswersMap] = useState<Record<number, string>>({});
  const [collocationLeft, setCollocationLeft] = useState<string | null>(null);
  const [matchedPairsMap, setMatchedPairsMap] = useState<Record<number, { left: string; right: string }[]>>({});
  const [resultsMap, setResultsMap] = useState<Record<number, PracticeSubmitResult>>({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  const loadFoundation = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await toeicService.getFoundation();
      const loadedUnits = data.units || [];
      setUnits(loadedUnits);
      setCefrLevels(data.cefrLevels || []);
      const firstPopulated = CEFR_CODES.find((lvl) =>
        loadedUnits.some((u) => (u.cefr_level || 'A2').toUpperCase() === lvl)
      );
      if (firstPopulated) {
        setActiveCefr((prev) =>
          loadedUnits.some((u) => (u.cefr_level || 'A2').toUpperCase() === prev) ? prev : firstPopulated
        );
      }
      setSelectedUnitId((prev) => (prev !== null && loadedUnits.some((u) => u.id === prev) ? prev : null));
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải dữ liệu Nền tảng TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFoundation();
  }, [loadFoundation]);

  const activeUnit = useMemo(
    () => (selectedUnitId !== null ? units.find((u) => u.id === selectedUnitId) || null : null),
    [units, selectedUnitId]
  );

  const activeLesson = useMemo(() => {
    if (!selectedLessonId) return null;
    if (lessonDetail && lessonDetail.id === selectedLessonId) return lessonDetail;
    return activeUnit?.lessons.find((l) => l.id === selectedLessonId) || null;
  }, [activeUnit, lessonDetail, selectedLessonId]);

  const unitAllVocabs = useMemo(() => {
    if (!activeUnit || activeUnit.isLocked) return [];
    return activeUnit.lessons.filter((l) => !l.isLocked).flatMap((l) => l.vocabularies || []);
  }, [activeUnit]);

  const handleSelectUnit = (unit: FoundationUnit) => {
    setSelectedUnitId(unit.id);
    setSelectedLessonId(null);
    setLessonDetail(null);
    setIsUnitFlashcardMode(false);
    setSubTab('lessons');
  };

  const handleBackToUnits = () => {
    setSelectedUnitId(null);
    setSelectedLessonId(null);
    setLessonDetail(null);
    setIsUnitFlashcardMode(false);
    setSubTab('lessons');
  };

  const handleBackToLessons = () => {
    setSelectedLessonId(null);
    setLessonDetail(null);
    setIsUnitFlashcardMode(false);
    setSubTab('lessons');
  };

  const handleOpenLesson = async (lesson: FoundationLesson) => {
    setIsUnitFlashcardMode(false);
    setSelectedLessonId(lesson.id);
    setVocabViewMode('FLASHCARD');
    if (lesson.isLocked) {
      setLessonDetail(lesson);
      return;
    }
    setLessonDetail(lesson);
    setLessonLoading(true);
    try {
      const fullLesson = await toeicService.getFoundationLesson(lesson.id);
      setLessonDetail(fullLesson);
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể tải danh sách từ vựng của bài học', 'error');
    } finally {
      setLessonLoading(false);
    }
  };

  const handleSaveWord = async (vocabId: number, word: string) => {
    setSavingWordId(vocabId);
    try {
      await vocabularyService.saveVocabulary(vocabId);
      setSavedWordIds((prev) => new Set(prev).add(vocabId));
      showToast(`Đã lưu "${word}" vào sổ tay từ vựng`, 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể lưu từ vựng', 'error');
    } finally {
      setSavingWordId(null);
    }
  };

  const handleRateWord = async (vocabId: number, rating: number) => {
    setRatingVocabId(vocabId);
    try {
      const updated = await srsService.recordReview(vocabId, rating);
      const nextProgress = {
        status: updated?.status || 'learning',
        repetitions: updated?.repetitions ?? 0,
        interval_days: updated?.interval_days ?? 1,
        ease_factor: updated?.ease_factor ?? 2.5,
        next_review_date: updated?.next_review_date ?? null
      };

      setLessonDetail((prev) => {
        if (!prev) return prev;
        const nextVocabs = prev.vocabularies.map((v) =>
          v.id === vocabId ? { ...v, progress: nextProgress } : v
        );
        return {
          ...prev,
          vocabularies: nextVocabs,
          learnedCount: nextVocabs.filter((v) => Boolean(v.progress)).length,
          masteredCount: nextVocabs.filter((v) => v.progress?.status === 'mastered').length
        };
      });

      setUnits((prev) =>
        prev.map((unit) => {
          const hasWord = unit.lessons.some((l) => l.vocabularies.some((v) => v.id === vocabId));
          if (!hasWord) return unit;
          const nextLessons = unit.lessons.map((lesson) => {
            if (!lesson.vocabularies.some((v) => v.id === vocabId)) return lesson;
            const nextVocabs = lesson.vocabularies.map((v) =>
              v.id === vocabId ? { ...v, progress: nextProgress } : v
            );
            return {
              ...lesson,
              vocabularies: nextVocabs,
              learnedCount: nextVocabs.filter((v) => Boolean(v.progress)).length,
              masteredCount: nextVocabs.filter((v) => v.progress?.status === 'mastered').length
            };
          });
          return {
            ...unit,
            lessons: nextLessons,
            learnedCount: nextLessons.reduce((sum, l) => sum + (l.learnedCount ?? l.vocabularies.filter((v) => Boolean(v.progress)).length), 0),
            masteredCount: nextLessons.reduce((sum, l) => sum + (l.masteredCount || 0), 0)
          };
        })
      );

      refreshStreak().catch(() => {});
      return true;
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể lưu đánh giá từ vựng', 'error');
      return false;
    } finally {
      setRatingVocabId(null);
    }
  };

  const handleSubmitExercise = async (exercise: ToeicExercise, answerPayload: string | unknown[]) => {
    setSubmittingId(exercise.id);
    try {
      const result = await toeicService.submitPractice(exercise.id, {
        answer: answerPayload,
        studyTimeSeconds: 30
      });
      setResultsMap((prev) => ({ ...prev, [exercise.id]: result }));
      if (result.isCorrect) {
        refreshStreak().catch(() => {});
      }
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể chấm bài tập', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleToggleToken = (exerciseId: number, token: string) => {
    setSelectedTokensMap((prev) => {
      const current = prev[exerciseId] || [];
      const exists = current.includes(token);
      return {
        ...prev,
        [exerciseId]: exists ? current.filter((t) => t !== token) : [...current, token]
      };
    });
  };

  const handlePairRight = (exerciseId: number, rightVal: string) => {
    if (!collocationLeft) return;
    setMatchedPairsMap((prev) => {
      const existing = prev[exerciseId] || [];
      const filtered = existing.filter((p) => p.left !== collocationLeft && p.right !== rightVal);
      return {
        ...prev,
        [exerciseId]: [...filtered, { left: collocationLeft, right: rightVal }]
      };
    });
    setCollocationLeft(null);
  };

  const writingTargetKeywords = useMemo(() => {
    if (activeLesson && !activeLesson.isLocked && activeLesson.vocabularies.length > 0) {
      return activeLesson.vocabularies.slice(0, 5).map((v) => v.word);
    }
    if (!activeUnit || activeUnit.isLocked) return [];
    return activeUnit.lessons
      .flatMap((l) => l.vocabularies)
      .slice(0, 5)
      .map((v) => v.word);
  }, [activeLesson, activeUnit]);

  const filteredUnits = useMemo(
    () => units.filter((u) => (u.cefr_level || 'A2').toUpperCase() === activeCefr),
    [units, activeCefr]
  );

  const activeCefrMeta = useMemo(
    () => cefrLevels.find((item) => item.level === activeCefr) || null,
    [cefrLevels, activeCefr]
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return <ErrorAlert title="Lỗi tải Nền tảng TOEIC" message={loadError} onRetry={loadFoundation} />;
  }

  if (!activeUnit) {
    return (
      <div className="flex flex-col gap-6" data-testid="foundation-view">
        <PageHeader
          title="Nền tảng từ vựng & ngữ pháp TOEIC"
          description="Chọn cấp độ CEFR (A1–C2) và Unit phù hợp để luyện tập Flashcard từ vựng và nắm vững ngữ pháp cốt lõi."
        />
        <Tabs value={activeCefr} onValueChange={(v) => setActiveCefr(v as CefrLevelMeta['level'])}>
          <TabsList className="w-full justify-start overflow-x-auto no-scrollbar">
            {CEFR_CODES.map((level) => {
              const count = units.filter((u) => (u.cefr_level || 'A2').toUpperCase() === level).length;
              return (
                <TabsTrigger key={level} value={level} className="gap-1.5">
                  <span>{level}</span>
                  <span className="text-xs opacity-70 tabular-nums">({count})</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        {activeCefrMeta && (
          <div className="flex flex-col gap-0.5">
            <h2 className="font-heading text-base font-extrabold text-ink m-0">{activeCefrMeta.title}</h2>
            {activeCefrMeta.description && (
              <p className="text-sm text-ink-soft m-0">{activeCefrMeta.description}</p>
            )}
          </div>
        )}

        {filteredUnits.length > 0 ? (
          <FoundationUnitGrid units={filteredUnits} onSelectUnit={handleSelectUnit} />
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-ink-muted">
              Cấp độ {activeCefr} chưa có Unit nào. Hãy chọn cấp độ khác hoặc thêm Unit từ trang quản trị.
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  const hasGrammar = activeUnit.grammar_notes.length > 0;
  const hasPractice = activeUnit.exercises.length > 0;
  const hasMultipleTabs = hasGrammar || hasPractice;
  const effectiveSubTab =
    subTab === 'grammar' && !hasGrammar
      ? 'lessons'
      : subTab === 'practice' && !hasPractice
      ? 'lessons'
      : subTab;

  const isPracticingFlashcard = Boolean(activeLesson || isUnitFlashcardMode);

  const renderLessonList = () => (
    <div className="flex flex-col gap-4" data-testid="unit-lesson-list">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-heading text-lg font-extrabold text-ink m-0">Bài học & Luyện Flashcard</h2>
          <p className="text-sm text-ink-soft m-0 mt-0.5">
            Chọn một Lesson để luyện tập Flashcard hoặc mở chế độ ôn toàn bộ Unit.
          </p>
        </div>
        {unitAllVocabs.length > 0 && (
          <Button variant="soft" size="sm" onClick={() => setIsUnitFlashcardMode(true)}>
            <Cards data-icon="inline-start" />
            <span>Luyện Flashcard cả Unit ({unitAllVocabs.length} thẻ)</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {activeUnit.lessons.map((lesson) => {
          const lessonImg = resolveAssetUrl(lesson.image_url);
          const learnedCount =
            lesson.learnedCount ?? lesson.vocabularies.filter((v) => Boolean(v.progress)).length;
          const lessonPercent =
            lesson.totalVocabularies > 0
              ? Math.round((learnedCount / lesson.totalVocabularies) * 100)
              : 0;
          const isCompleted =
            !lesson.isLocked && lesson.totalVocabularies > 0 && learnedCount >= lesson.totalVocabularies;
          const hasPartial = !lesson.isLocked && !isCompleted && learnedCount > 0;
          return (
            <Card
              key={lesson.id}
              className={`justify-between hover:border-primary/60 transition-colors${isCompleted ? ' border-success-line/60' : ''}`}
              data-testid={`lesson-card-${lesson.lesson_number}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start gap-3">
                  {lessonImg ? (
                    <img
                      src={lessonImg}
                      alt={lesson.title}
                      className="size-14 rounded-xl border border-line object-cover shrink-0 bg-primary-soft"
                    />
                  ) : (
                    <div className="size-14 rounded-xl border border-line bg-primary-soft flex items-center justify-center shrink-0">
                      <Cards className="size-6 text-primary" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-brand-ink">
                          Lesson {activeUnit.unit_number}.{lesson.lesson_number}
                        </span>
                        {isCompleted && (
                          <Badge variant="success" size="sm" data-testid={`lesson-done-${lesson.id}`}>
                            Đã học
                          </Badge>
                        )}
                        {hasPartial && (
                          <Badge variant="secondary" size="sm">
                            Đang học {learnedCount}/{lesson.totalVocabularies}
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-ink-muted tabular-nums">
                        {lesson.totalVocabularies} từ
                      </span>
                    </div>
                    <CardTitle className="text-base font-extrabold text-ink leading-snug">
                      {lesson.title}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {lesson.topic_summary && (
                  <p className="text-xs text-ink-soft leading-relaxed line-clamp-2 m-0">
                    {lesson.topic_summary}
                  </p>
                )}
                <ProgressBar value={lessonPercent} size="sm" tone="primary" />
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  onClick={() => handleOpenLesson(lesson)}
                >
                  {lesson.isLocked ? (
                    <>
                      <Lock data-icon="inline-start" />
                      <span>Mở khóa Lesson</span>
                    </>
                  ) : (
                    <>
                      <Cards data-icon="inline-start" />
                      <span>Luyện Flashcard</span>
                      <ArrowRight data-icon="inline-end" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6" data-testid="foundation-view">
      {isPracticingFlashcard ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <Button variant="outline" size="sm" onClick={handleBackToLessons}>
              <ArrowLeft data-icon="inline-start" />
              <span>Unit {activeUnit.unit_number}</span>
            </Button>
            <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-muted">
              <LinkButton tone="muted" onClick={handleBackToUnits}>
                Nền tảng
              </LinkButton>
              <CaretRight className="size-3.5" aria-hidden="true" />
              <LinkButton tone="muted" onClick={handleBackToLessons}>
                Unit {activeUnit.unit_number}
              </LinkButton>
              <CaretRight className="size-3.5" aria-hidden="true" />
              <span aria-current="page" className="text-ink">
                {activeLesson
                  ? `Lesson ${activeUnit.unit_number}.${activeLesson.lesson_number} · ${activeLesson.title}`
                  : 'Flashcard tổng hợp'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {activeLesson && (
              <>
                <Button
                  size="sm"
                  variant={vocabViewMode === 'FLASHCARD' ? 'primary' : 'outline'}
                  onClick={() => setVocabViewMode('FLASHCARD')}
                >
                  <Cards data-icon="inline-start" />
                  <span>Flashcard</span>
                </Button>
                <Button
                  size="sm"
                  variant={vocabViewMode === 'LIST' ? 'primary' : 'outline'}
                  onClick={() => setVocabViewMode('LIST')}
                >
                  <ListBullets data-icon="inline-start" />
                  <span>Danh sách từ</span>
                </Button>
              </>
            )}
            {writingTargetKeywords.length > 0 && (
              <Button
                variant="accent"
                size="sm"
                onClick={() =>
                  openWritingStudio({
                    collectionId: activeUnit.collection_id ?? activeUnit.id,
                    title: activeLesson ? `Vận dụng: ${activeLesson.title}` : `Vận dụng: ${activeUnit.title}`,
                    level: activeUnit.cefr_level || undefined,
                    targetKeywords: writingTargetKeywords
                  })
                }
              >
                <PencilSimpleLine data-icon="inline-start" />
                <span>Viết với {writingTargetKeywords.length} từ chủ đề</span>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-muted">
              <LinkButton tone="muted" onClick={handleBackToUnits}>
                Nền tảng
              </LinkButton>
              <CaretRight className="size-3.5" aria-hidden="true" />
              <span aria-current="page" className="text-ink">
                Unit {activeUnit.unit_number}
              </span>
            </nav>

            {writingTargetKeywords.length > 0 && (
              <Button
                variant="accent"
                size="sm"
                onClick={() =>
                  openWritingStudio({
                    collectionId: activeUnit.collection_id ?? activeUnit.id,
                    title: `Vận dụng: ${activeUnit.title}`,
                    level: activeUnit.cefr_level || undefined,
                    targetKeywords: writingTargetKeywords
                  })
                }
              >
                <PencilSimpleLine data-icon="inline-start" />
                <span>Viết với {writingTargetKeywords.length} từ chủ đề</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-ink m-0">{activeUnit.title}</h1>
            {activeUnit.cefr_level && (
              <Badge variant="brand" size="sm">
                {activeUnit.cefr_level}
              </Badge>
            )}
          </div>
        </div>
      )}

      {activeUnit.isLocked ? (
        <Card className="border-accent-edge/40 bg-accent-soft/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Crown className="size-5 text-accent" />
              <span>{activeUnit.title} thuộc gói PRO</span>
            </CardTitle>
            <CardDescription>
              Nâng cấp tài khoản PRO để mở khóa toàn bộ Lesson, Flashcard từ vựng minh họa, ngữ pháp nâng cao và bài tập thực chiến TOEIC.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(activeUnit.lessons[0]?.vocabularies || []).slice(0, 2).map((preview) => (
                <div key={preview.id} className="rounded-xl border-2 border-line bg-surface p-3 flex items-center gap-3 opacity-85">
                  {resolveAssetUrl(preview.image_url) && (
                    <img
                      src={resolveAssetUrl(preview.image_url)!}
                      alt={preview.word}
                      className="size-12 rounded-lg border border-line object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-extrabold text-ink">{preview.word}</span>
                      {preview.pos && <span className="text-xs italic text-ink-muted">{preview.pos}</span>}
                    </div>
                    <div className="text-xs text-ink-muted">{preview.ipa} · {preview.meaning}</div>
                  </div>
                </div>
              ))}
            </div>
            {onOpenPayment && (
              <Button variant="accent" className="self-start" onClick={onOpenPayment}>
                <Crown data-icon="inline-start" />
                <span>Mở khóa ngay với gói PRO</span>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : isUnitFlashcardMode ? (
        <div className="flex flex-col gap-5" data-testid="unit-flashcard-workspace">
          <FoundationFlashcardDeck
            vocabularies={unitAllVocabs}
            savedWordIds={savedWordIds}
            savingWordId={savingWordId}
            ratingVocabId={ratingVocabId}
            completeLabel="Quay lại danh sách bài học"
            onSpeak={speak}
            onSaveWord={handleSaveWord}
            onRateWord={handleRateWord}
            onComplete={() => setIsUnitFlashcardMode(false)}
          />
        </div>
      ) : activeLesson ? (
        <div className="flex flex-col gap-5" data-testid="lesson-vocabulary-detail">
          {lessonLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-36 rounded-2xl" />
              <Skeleton className="h-36 rounded-2xl" />
            </div>
          ) : activeLesson.vocabularies.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Lesson này chưa có từ vựng.
              </CardContent>
            </Card>
          ) : vocabViewMode === 'FLASHCARD' ? (
            <FoundationFlashcardDeck
              vocabularies={activeLesson.vocabularies}
              savedWordIds={savedWordIds}
              savingWordId={savingWordId}
              ratingVocabId={ratingVocabId}
              completeLabel="Quay lại danh sách bài học"
              onSpeak={speak}
              onSaveWord={handleSaveWord}
              onRateWord={handleRateWord}
              onComplete={handleBackToLessons}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeLesson.vocabularies.map((vocab) => {
                const imgSrc = resolveAssetUrl(vocab.image_url);
                const isSaved = savedWordIds.has(vocab.id);
                const statusMeta = getVocabStatusMeta(vocab.progress);
                return (
                  <Card key={vocab.id} data-testid="vocab-detail-card">
                    <CardContent className="p-4 sm:p-5 flex gap-4 items-start">
                      <div className="size-24 rounded-2xl border-2 border-line bg-primary-soft/50 overflow-hidden shrink-0 flex items-center justify-center">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={vocab.word}
                            className="size-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="size-8 text-primary/60" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-heading text-lg sm:text-xl font-black text-ink">
                                {vocab.word}
                              </span>
                              {vocab.pos && (
                                <span className="text-xs font-medium italic text-ink-muted">
                                  {vocab.pos}
                                </span>
                              )}
                              <Badge variant={statusMeta.variant} size="sm" data-testid="vocab-list-status">
                                {statusMeta.label}
                              </Badge>
                            </div>
                            {vocab.ipa && (
                              <span className="font-mono text-xs text-ink-muted">{vocab.ipa}</span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              size="icon-sm"
                              variant="outline"
                              aria-label={`Nghe phát âm ${vocab.word}`}
                              onClick={() => speak(vocab.word, 1, vocab.audio_url)}
                            >
                              <SpeakerHigh />
                            </Button>
                            <Button
                              size="icon-sm"
                              variant={isSaved ? 'soft' : 'outline'}
                              aria-label={`Lưu từ ${vocab.word}`}
                              disabled={savingWordId === vocab.id}
                              onClick={() => handleSaveWord(vocab.id, vocab.word)}
                            >
                              <BookmarkSimple weight={isSaved ? 'fill' : 'bold'} />
                            </Button>
                          </div>
                        </div>

                        <p className="text-sm sm:text-base font-bold text-ink m-0">
                          {vocab.meaning}
                        </p>

                        {vocab.example_sentence && (
                          <div className="rounded-xl bg-sunken border border-line px-3 py-2 text-xs">
                            <p className="font-semibold text-ink m-0">{vocab.example_sentence}</p>
                            {vocab.example_meaning && (
                              <p className="text-ink-muted m-0 mt-0.5">{vocab.example_meaning}</p>
                            )}
                          </div>
                        )}

                        {Array.isArray(vocab.collocations) && vocab.collocations.length > 0 && (
                          <p className="text-xs text-ink-soft m-0 leading-relaxed">
                            <span className="font-semibold text-ink-muted">Cụm từ: </span>
                            {vocab.collocations.map((col) => `${col.pair} (${col.meaning})`).join(' · ')}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {srsRatings.map((opt) => (
                            <Button
                              key={opt.rating}
                              size="xs"
                              variant="outline"
                              disabled={ratingVocabId === vocab.id}
                              onClick={() => handleRateWord(vocab.id, opt.rating)}
                            >
                              {opt.label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : !hasMultipleTabs ? (
        renderLessonList()
      ) : (
        <Tabs value={effectiveSubTab} onValueChange={(v) => setSubTab(v as 'lessons' | 'grammar' | 'practice')}>
          <TabsList>
            <TabsTrigger value="lessons">
              <Cards data-icon="inline-start" />
              <span>Bài học ({activeUnit.lessons.length})</span>
            </TabsTrigger>
            {hasGrammar && (
              <TabsTrigger value="grammar">
                <BookOpenText data-icon="inline-start" />
                <span>Ngữ pháp ({activeUnit.grammar_notes.length})</span>
              </TabsTrigger>
            )}
            {hasPractice && (
              <TabsTrigger value="practice">
                <Target data-icon="inline-start" />
                <span>Vận dụng ({activeUnit.exercises.length})</span>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="lessons" className="mt-4">
            {renderLessonList()}
          </TabsContent>

          <TabsContent value="grammar" className="mt-4">
            <div className="flex flex-col gap-4">
              {activeUnit.grammar_notes.map((note, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <BookOpenText className="size-5 text-brand" />
                      <span>{note.title}</span>
                    </CardTitle>
                    <div className="mt-1 inline-flex w-fit rounded-lg bg-brand-soft px-3 py-1 font-mono text-xs font-bold text-brand-ink">
                      {note.formula}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <p className="text-sm text-ink-soft leading-relaxed m-0">{note.explanation}</p>
                    <div className="rounded-xl bg-sunken border border-line p-3.5 flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-ink-muted">Ví dụ</span>
                      {note.examples.map((ex, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-sm font-semibold text-ink">
                          <span>{ex}</span>
                          <IconButton size="xs" label="Nghe câu ví dụ" onClick={() => speak(ex)}>
                            <SpeakerHigh />
                          </IconButton>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {activeUnit.grammar_notes.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-ink-muted">
                    Unit này chưa có ghi chú ngữ pháp. Hãy bắt đầu từ tab Bài học.
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="practice" className="mt-4">
            <div className="flex flex-col gap-4">
              {activeUnit.exercises.map((ex) => {
                const res = resultsMap[ex.id];
                const tokens = ex.metadata?.tokens || [];
                const selectedTokens = selectedTokensMap[ex.id] || [];
                const pairs = ex.metadata?.pairs || [];
                const matchedPairs = matchedPairsMap[ex.id] || [];

                return (
                  <Card key={ex.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-brand-ink">
                          {formatQuestionType(ex.question_type)}
                        </span>
                        {ex.grammar_point && <span className="text-xs font-semibold text-ink-muted">{ex.grammar_point}</span>}
                      </div>
                      <CardTitle className="mt-2 text-base font-bold text-ink">{ex.question_text}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      {ex.question_type === 'COLLOCATION_MATCHING' && pairs.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-bold text-ink-muted">Động từ / Từ đầu</span>
                              {pairs.map((p) => {
                                const isActive = collocationLeft === p.left;
                                const paired = matchedPairs.find((m) => m.left === p.left);
                                return (
                                  <Button
                                    key={p.left}
                                    variant={isActive ? 'brand' : paired ? 'soft' : 'outline'}
                                    size="sm"
                                    className="justify-between"
                                    onClick={() => setCollocationLeft(p.left)}
                                  >
                                    <span>{p.left}</span>
                                    {paired && <span className="text-xs opacity-80">→ {paired.right}</span>}
                                  </Button>
                                );
                              })}
                            </div>
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-bold text-ink-muted">Cụm từ đi kèm</span>
                              {[...pairs].reverse().map((p) => {
                                const isPaired = matchedPairs.some((m) => m.right === p.right);
                                return (
                                  <Button
                                    key={p.right}
                                    variant={isPaired ? 'soft' : 'outline'}
                                    size="sm"
                                    disabled={!collocationLeft}
                                    onClick={() => handlePairRight(ex.id, p.right)}
                                  >
                                    {p.right}
                                  </Button>
                                );
                              })}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            className="self-start"
                            disabled={matchedPairs.length !== pairs.length || submittingId === ex.id}
                            isLoading={submittingId === ex.id}
                            onClick={() => handleSubmitExercise(ex, matchedPairs)}
                          >
                            Kiểm tra ghép cặp ({matchedPairs.length}/{pairs.length})
                          </Button>
                        </div>
                      )}

                      {ex.question_type === 'SENTENCE_BUILDING' && tokens.length > 0 && (
                        <div className="flex flex-col gap-3">
                          {ex.metadata?.translation && (
                            <p className="text-xs font-semibold text-ink-muted m-0">Gợi ý nghĩa: {ex.metadata.translation}</p>
                          )}
                          <div className="min-h-14 rounded-xl border-2 border-dashed border-line-strong bg-sunken p-3 flex flex-wrap gap-2">
                            {selectedTokens.length === 0 ? (
                              <span className="text-xs text-ink-muted">Bấm các từ bên dưới theo đúng thứ tự câu...</span>
                            ) : (
                              selectedTokens.map((t, i) => (
                                <Button key={`${t}-${i}`} variant="brand" size="xs" onClick={() => handleToggleToken(ex.id, t)}>
                                  {t}
                                </Button>
                              ))
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {tokens
                              .filter((t) => !selectedTokens.includes(t))
                              .map((t, i) => (
                                <Button key={`${t}-${i}`} variant="outline" size="xs" onClick={() => handleToggleToken(ex.id, t)}>
                                  {t}
                                </Button>
                              ))}
                          </div>
                          <Button
                            size="sm"
                            className="self-start"
                            disabled={selectedTokens.length === 0 || submittingId === ex.id}
                            isLoading={submittingId === ex.id}
                            onClick={() => handleSubmitExercise(ex, selectedTokens)}
                          >
                            Kiểm tra câu
                          </Button>
                        </div>
                      )}

                      {(ex.question_type === 'ERROR_CORRECTION' || ex.question_type === 'MULTIPLE_CHOICE') &&
                        Array.isArray(ex.options) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {ex.options.map((opt) => (
                              <Button
                                key={opt}
                                variant={textAnswersMap[ex.id] === opt ? 'brand' : 'outline'}
                                size="md"
                                className="justify-start h-auto py-3 text-left whitespace-normal font-sans font-semibold tracking-normal"
                                disabled={submittingId === ex.id}
                                onClick={() => {
                                  setTextAnswersMap((prev) => ({ ...prev, [ex.id]: opt }));
                                  handleSubmitExercise(ex, opt);
                                }}
                              >
                                {opt}
                              </Button>
                            ))}
                          </div>
                        )}

                      {ex.question_type === 'CLOZE_TEST' && (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <Input
                            placeholder="Nhập từ còn thiếu..."
                            value={textAnswersMap[ex.id] || ''}
                            onChange={(e) => setTextAnswersMap((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                          />
                          <Button
                            disabled={!textAnswersMap[ex.id]?.trim() || submittingId === ex.id}
                            isLoading={submittingId === ex.id}
                            onClick={() => handleSubmitExercise(ex, textAnswersMap[ex.id] || '')}
                          >
                            Kiểm tra
                          </Button>
                        </div>
                      )}

                      {res && (
                        <div
                          className={cn(
                            'rounded-xl border p-3.5 text-sm',
                            res.isCorrect
                              ? 'border-success-line bg-success-soft text-success-ink'
                              : 'border-danger-line bg-danger-soft text-danger-ink'
                          )}
                        >
                          <div className="flex items-center gap-2 font-extrabold">
                            {res.isCorrect ? <CheckCircle className="size-4" /> : <XCircle className="size-4" />}
                            <span>{res.isCorrect ? 'Chính xác!' : `Đáp án đúng: ${res.correctAnswer}`}</span>
                          </div>
                          {res.explanation && <p className="mt-1 text-xs leading-relaxed m-0">{res.explanation}</p>}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {activeUnit.exercises.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-ink-muted">
                    Unit này chưa có bài tập vận dụng. Bạn có thể luyện thêm ở mục Reading hoặc Writing.
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};
