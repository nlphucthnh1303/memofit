import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Volume2,
  Crown,
  PenLine,
  Sparkles,
  CheckCircle2,
  RotateCw,
  BookmarkPlus,
  Lock,
  ArrowLeft,
  ArrowRight,
  Layers,
  List,
  Image as ImageIcon
} from 'lucide-react';
import {
  toeicService,
  type FoundationUnit,
  type FoundationLesson,
  type ToeicExercise,
  type PracticeSubmitResult
} from '../../services/toeicService';
import { vocabularyService } from '../../services/vocabularyService';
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
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';

interface FoundationViewProps {
  onOpenPayment?: () => void;
}

const resolveAssetUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const apiUrl = import.meta.env.VITE_API_URL || '';
  const origin = apiUrl.replace(/\/api(?:\/v1)?\/?$/, '');
  return `${origin}${path}`;
};

export const FoundationView: React.FC<FoundationViewProps> = ({ onOpenPayment }) => {
  const { openWritingStudio, refreshStreak } = useGameStore();
  const { showToast } = useToast();
  const { speak } = useSpeech();

  const [units, setUnits] = useState<FoundationUnit[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [lessonDetail, setLessonDetail] = useState<FoundationLesson | null>(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [subTab, setSubTab] = useState<'lessons' | 'grammar' | 'practice'>('lessons');
  const [vocabViewMode, setVocabViewMode] = useState<'LIST' | 'FLASHCARD'>('LIST');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [flippedMap, setFlippedMap] = useState<Record<number, boolean>>({});
  const [savingWordId, setSavingWordId] = useState<number | null>(null);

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
      if (loadedUnits.length > 0 && !loadedUnits.some((u) => u.id === selectedUnitId)) {
        setSelectedUnitId(loadedUnits[0].id);
      }
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải dữ liệu Nền tảng TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [selectedUnitId]);

  useEffect(() => {
    loadFoundation();
  }, [loadFoundation]);

  const activeUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) || units[0] || null,
    [units, selectedUnitId]
  );

  const activeLesson = useMemo(() => {
    if (!selectedLessonId) return null;
    if (lessonDetail && lessonDetail.id === selectedLessonId) return lessonDetail;
    return activeUnit?.lessons.find((l) => l.id === selectedLessonId) || null;
  }, [activeUnit, lessonDetail, selectedLessonId]);

  const handleSelectUnit = (unit: FoundationUnit) => {
    setSelectedUnitId(unit.id);
    setSelectedLessonId(null);
    setLessonDetail(null);
    setSubTab('lessons');
  };

  const handleOpenLesson = async (lesson: FoundationLesson) => {
    setSelectedLessonId(lesson.id);
    setVocabViewMode('LIST');
    setFlippedMap({});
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
      showToast(`Đã lưu "${word}" vào sổ tay từ vựng`, 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể lưu từ vựng', 'error');
    } finally {
      setSavingWordId(null);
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
        showToast('Chính xác! Tiến độ đã được ghi nhận.', 'success');
        refreshStreak().catch(() => {});
      } else {
        showToast('Chưa đúng — hãy xem giải thích và thử lại.', 'warning');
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

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

  return (
    <div className="flex flex-col gap-6" data-testid="foundation-view">
      <div className="rounded-2xl border-2 border-primary-edge/30 bg-primary text-primary-foreground p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="accent" size="sm" className="mb-2">
            TRỤ CỘT 1 · FOUNDATION
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-black tracking-tight">
            Nền tảng Từ vựng & Ngữ pháp TOEIC
          </h1>
          <p className="mt-1 text-sm text-primary-foreground/90 max-w-2xl">
            Học theo từng Unit và Lesson chủ đề cụ thể kèm hình ảnh, loại từ, nghĩa và ngữ pháp cốt lõi trước khi vận dụng viết câu.
          </p>
        </div>
        {writingTargetKeywords.length > 0 && activeUnit && (
          <Button
            variant="accent"
            size="lg"
            onClick={() =>
              openWritingStudio({
                collectionId: activeUnit.collection_id ?? activeUnit.id,
                title: activeLesson
                  ? `Vận dụng: ${activeLesson.title}`
                  : `Vận dụng: ${activeUnit.title}`,
                level: activeUnit.cefr_level || 'A2',
                targetKeywords: writingTargetKeywords
              })
            }
          >
            <PenLine data-icon="inline-start" />
            <span>Viết với {writingTargetKeywords.length} từ chủ đề</span>
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-sm font-extrabold uppercase tracking-wider text-ink-muted">
            Chọn Unit học tập ({units.length} Unit)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {units.map((unit) => {
            const isSelected = activeUnit?.id === unit.id;
            const percent =
              unit.totalVocabularies > 0
                ? Math.round((unit.masteredCount / unit.totalVocabularies) * 100)
                : 0;
            const unitImg = resolveAssetUrl(unit.image_url);
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleSelectUnit(unit)}
                data-testid={`unit-card-${unit.unit_number}`}
                className={cn(
                  'text-left rounded-2xl border-2 p-4 transition-all flex flex-col justify-between gap-3 bg-surface',
                  isSelected
                    ? 'border-primary ring-3 ring-primary/15'
                    : 'border-line hover:border-line-strong'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {unitImg ? (
                      <img
                        src={unitImg}
                        alt={unit.title}
                        className="size-12 rounded-xl border border-line object-cover shrink-0 bg-primary-soft"
                      />
                    ) : (
                      <div className="size-12 rounded-xl border border-line bg-primary-soft flex items-center justify-center shrink-0">
                        <Layers className="size-5 text-primary" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <Badge variant={unit.access_tier === 'PRO' ? 'accent' : 'default'} size="sm">
                          {unit.access_tier === 'PRO' ? 'PRO' : 'FREE'} · {unit.cefr_level || 'A2'}
                        </Badge>
                      </div>
                      <h3 className="font-heading text-sm sm:text-base font-extrabold text-ink line-clamp-2">
                        {unit.title}
                      </h3>
                    </div>
                  </div>
                  {unit.isLocked && <Lock className="size-4 text-accent shrink-0" />}
                </div>

                {unit.description && (
                  <p className="text-xs text-ink-muted line-clamp-2 m-0">{unit.description}</p>
                )}

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-ink-soft">
                    <span>
                      {unit.totalLessons} Lesson · {unit.totalVocabularies} từ vựng
                    </span>
                    <span>{percent}% thuộc</span>
                  </div>
                  <ProgressBar value={percent} size="sm" tone="primary" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeUnit && activeUnit.isLocked ? (
        <Card className="border-accent-edge/40 bg-accent-soft/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Crown className="size-5 text-accent" />
              <span>{activeUnit.title} thuộc gói PRO</span>
            </CardTitle>
            <CardDescription>
              Nâng cấp tài khoản PRO để mở khóa toàn bộ Lesson, danh sách từ vựng minh họa, ngữ pháp nâng cao và bài tập thực chiến TOEIC.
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
                      {preview.pos && <Badge variant="neutral" size="sm">{preview.pos}</Badge>}
                    </div>
                    <div className="text-xs text-ink-muted">{preview.ipa} · {preview.meaning}</div>
                  </div>
                </div>
              ))}
            </div>
            {onOpenPayment && (
              <Button variant="accent" size="lg" className="self-start" onClick={onOpenPayment}>
                <Crown data-icon="inline-start" />
                <span>Mở khóa ngay với gói PRO</span>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : activeUnit ? (
        <Tabs value={subTab} onValueChange={(v) => setSubTab(v as 'lessons' | 'grammar' | 'practice')}>
          <TabsList className="grid w-full max-w-xl grid-cols-3 h-11 rounded-xl bg-muted p-1">
            <TabsTrigger value="lessons" className="rounded-lg font-heading font-extrabold text-xs sm:text-sm">
              Bài học Lesson ({activeUnit.lessons.length})
            </TabsTrigger>
            <TabsTrigger value="grammar" className="rounded-lg font-heading font-extrabold text-xs sm:text-sm">
              Ngữ pháp ({activeUnit.grammar_notes.length})
            </TabsTrigger>
            <TabsTrigger value="practice" className="rounded-lg font-heading font-extrabold text-xs sm:text-sm">
              Vận dụng ({activeUnit.exercises.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lessons" className="mt-4">
            {!activeLesson ? (
              <div className="flex flex-col gap-4" data-testid="unit-lesson-list">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-extrabold text-ink">
                      Danh sách Lesson trong {activeUnit.title}
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Bấm chọn một Lesson chủ đề cụ thể để mở danh sách từ vựng kèm hình ảnh, loại từ và nghĩa.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeUnit.lessons.map((lesson) => {
                    const lessonImg = resolveAssetUrl(lesson.image_url);
                    const lessonPercent =
                      lesson.totalVocabularies > 0
                        ? Math.round((lesson.masteredCount / lesson.totalVocabularies) * 100)
                        : 0;
                    return (
                      <Card
                        key={lesson.id}
                        className="justify-between hover:border-primary/60 transition-colors"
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
                                <BookOpen className="size-6 text-primary" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <Badge variant="brand" size="sm">
                                  Lesson {activeUnit.unit_number}.{lesson.lesson_number}
                                </Badge>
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
                            <span>Mở danh sách từ vựng</span>
                            <ArrowRight data-icon="inline-end" />
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4" data-testid="lesson-vocabulary-detail">
                <Card className="border-primary/30 bg-primary-soft/35">
                  <CardHeader className="pb-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedLessonId(null);
                            setLessonDetail(null);
                          }}
                        >
                          <ArrowLeft data-icon="inline-start" />
                          <span>Danh sách Lesson</span>
                        </Button>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="brand" size="sm">
                              Lesson {activeUnit.unit_number}.{activeLesson.lesson_number}
                            </Badge>
                            <Badge variant="neutral" size="sm">
                              {activeLesson.vocabularies.length} từ vựng
                            </Badge>
                          </div>
                          <CardTitle className="mt-1 text-lg sm:text-xl font-black text-ink">
                            {activeLesson.title}
                          </CardTitle>
                          {activeLesson.topic_summary && (
                            <CardDescription className="text-xs sm:text-sm text-ink-soft mt-0.5">
                              {activeLesson.topic_summary}
                            </CardDescription>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant={vocabViewMode === 'LIST' ? 'primary' : 'outline'}
                          onClick={() => setVocabViewMode('LIST')}
                        >
                          <List data-icon="inline-start" />
                          <span>Danh sách từ</span>
                        </Button>
                        <Button
                          size="sm"
                          variant={vocabViewMode === 'FLASHCARD' ? 'primary' : 'outline'}
                          onClick={() => setVocabViewMode('FLASHCARD')}
                        >
                          <RotateCw data-icon="inline-start" />
                          <span>Flashcard</span>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {lessonLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-36 rounded-2xl" />
                    <Skeleton className="h-36 rounded-2xl" />
                  </div>
                ) : activeLesson.vocabularies.length === 0 ? (
                  <Card>
                    <CardContent className="py-10 text-center text-sm text-ink-muted">
                      Lesson này chưa có từ vựng nào. Hãy thêm từ vựng trong Admin Console để hiển thị tại đây.
                    </CardContent>
                  </Card>
                ) : vocabViewMode === 'LIST' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeLesson.vocabularies.map((vocab) => {
                      const imgSrc = resolveAssetUrl(vocab.image_url);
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
                                      <Badge variant="brand" size="sm">
                                        {vocab.pos}
                                      </Badge>
                                    )}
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
                                    onClick={() => speak(vocab.word)}
                                  >
                                    <Volume2 />
                                  </Button>
                                  <Button
                                    size="icon-sm"
                                    variant="outline"
                                    aria-label={`Lưu từ ${vocab.word}`}
                                    disabled={savingWordId === vocab.id}
                                    onClick={() => handleSaveWord(vocab.id, vocab.word)}
                                  >
                                    <BookmarkPlus />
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
                                <div className="flex flex-wrap gap-1.5">
                                  {vocab.collocations.map((col, idx) => (
                                    <Badge key={idx} variant="outline" size="sm">
                                      {col.pair} · {col.meaning}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeLesson.vocabularies.map((vocab) => {
                      const isFlipped = Boolean(flippedMap[vocab.id]);
                      const imgSrc = resolveAssetUrl(vocab.image_url);
                      return (
                        <Card key={vocab.id} className="justify-between">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {imgSrc && (
                                  <img
                                    src={imgSrc}
                                    alt={vocab.word}
                                    className="size-12 rounded-xl border border-line object-cover shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <CardTitle className="text-xl font-black text-ink">{vocab.word}</CardTitle>
                                    {vocab.pos && <Badge variant="brand" size="sm">{vocab.pos}</Badge>}
                                  </div>
                                  {vocab.ipa && <span className="font-mono text-xs text-ink-muted">{vocab.ipa}</span>}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  size="icon-sm"
                                  variant="outline"
                                  aria-label={`Nghe phát âm ${vocab.word}`}
                                  onClick={() => speak(vocab.word)}
                                >
                                  <Volume2 />
                                </Button>
                                <Button
                                  size="icon-sm"
                                  variant="outline"
                                  aria-label={`Lưu từ ${vocab.word}`}
                                  disabled={savingWordId === vocab.id}
                                  onClick={() => handleSaveWord(vocab.id, vocab.word)}
                                >
                                  <BookmarkPlus />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="flex flex-col gap-3">
                            {!isFlipped ? (
                              <div className="rounded-xl bg-sunken p-3.5 border border-line">
                                <p className="font-bold text-ink text-sm m-0">{vocab.meaning}</p>
                              </div>
                            ) : (
                              <div className="rounded-xl bg-primary-soft/60 p-3.5 border border-primary/25 flex flex-col gap-1.5">
                                <p className="text-sm font-semibold text-ink m-0">{vocab.example_sentence}</p>
                                <p className="text-xs text-ink-soft m-0">{vocab.example_meaning}</p>
                              </div>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="self-start text-brand-ink"
                              onClick={() => setFlippedMap((prev) => ({ ...prev, [vocab.id]: !prev[vocab.id] }))}
                            >
                              <RotateCw data-icon="inline-start" />
                              <span>{isFlipped ? 'Xem nghĩa tiếng Việt' : 'Xem câu ví dụ'}</span>
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="grammar" className="mt-4">
            <div className="flex flex-col gap-4">
              {activeUnit.grammar_notes.map((note, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <BookOpen className="size-5 text-brand" />
                      <span>{note.title}</span>
                    </CardTitle>
                    <div className="mt-1 inline-flex w-fit rounded-lg bg-brand-soft border border-brand-line px-3 py-1 font-mono text-xs font-bold text-brand-ink">
                      {note.formula}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <p className="text-sm text-ink-soft leading-relaxed m-0">{note.explanation}</p>
                    <div className="rounded-xl bg-sunken border border-line p-3.5 flex flex-col gap-1.5">
                      <span className="text-xs font-bold uppercase text-ink-muted">Ví dụ chuẩn TOEIC</span>
                      {note.examples.map((ex, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-sm font-semibold text-ink">
                          <span>• {ex}</span>
                          <Button size="icon-xs" variant="ghost" onClick={() => speak(ex)}>
                            <Volume2 />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {activeUnit.grammar_notes.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-ink-muted">
                    Unit này tập trung vào vốn từ vựng theo Lesson. Hãy chọn tab Bài học Lesson để bắt đầu.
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
                        <Badge variant="brand" size="sm">
                          {ex.question_type}
                        </Badge>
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
                                className="justify-start h-auto py-3 text-left whitespace-normal"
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
                            'rounded-xl border-2 p-3.5 text-sm',
                            res.isCorrect
                              ? 'border-success-line bg-success-soft text-success-ink'
                              : 'border-danger-line bg-danger-soft text-danger-ink'
                          )}
                        >
                          <div className="flex items-center gap-2 font-extrabold">
                            <CheckCircle2 className="size-4" />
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
                    <Sparkles className="size-6 mx-auto mb-2 text-brand" />
                    Unit này chưa có bài tập bổ sung. Bạn có thể chuyển ngay sang Tab Writing hoặc Reading để thực hành!
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      ) : null}
    </div>
  );
};
