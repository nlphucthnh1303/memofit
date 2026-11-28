import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FileText, Sparkles, CheckCircle2, Crown, Lock } from 'lucide-react';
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

interface ReadingViewProps {
  onOpenPayment?: () => void;
}

const PART_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PART_5', label: 'Part 5 · Điền câu' },
  { id: 'PART_6', label: 'Part 6 · Điền đoạn' },
  { id: 'PART_7', label: 'Part 7 · Đọc hiểu' }
];

export const ReadingView: React.FC<ReadingViewProps> = ({ onOpenPayment }) => {
  const { refreshStreak } = useGameStore();
  const { showToast } = useToast();

  const [partFilter, setPartFilter] = useState<string>('ALL');
  const [exercises, setExercises] = useState<ToeicExercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedMap, setSelectedMap] = useState<Record<number, string>>({});
  const [resultsMap, setResultsMap] = useState<Record<number, PracticeSubmitResult>>({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);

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
        ...(partFilter !== 'ALL' ? { part: partFilter } : {})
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

  const handleSelectOption = async (item: ToeicExercise, option: string) => {
    setSelectedMap((prev) => ({ ...prev, [item.id]: option }));
    setSubmittingId(item.id);
    try {
      const result = await toeicService.submitPractice(item.id, {
        answer: option,
        studyTimeSeconds: 40
      });
      setResultsMap((prev) => ({ ...prev, [item.id]: result }));
      if (result.isCorrect) {
        showToast('Chính xác! Tiến độ đã được lưu.', 'success');
        refreshStreak().catch(() => {});
      }
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể chấm câu hỏi đọc hiểu', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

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
        explanation: apiError?.message || 'Dịch vụ Gia sư AI hiện tạm gián đoạn.',
        revealAnswer: mode === 'EXPLAIN'
      });
    } finally {
      setTutorLoading(false);
    }
  };

  const correctCount = useMemo(
    () => Object.values(resultsMap).filter((r) => r.isCorrect).length,
    [resultsMap]
  );

  return (
    <div className="flex flex-col gap-6" data-testid="reading-view">
      <div className="rounded-2xl border-2 border-primary-edge/30 bg-primary text-primary-foreground p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="accent" size="sm" className="mb-2">
            TRỤ CỘT 3 · READING (PART 5 – 7)
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-black tracking-tight">
            Đọc hiểu TOEIC & Gia sư AI Socratic
          </h1>
          <p className="mt-1 text-sm text-primary-foreground/90 max-w-2xl">
            Luyện câu Part 5, hoàn thành đoạn Part 6 và đọc hiểu đa đoạn Part 7. Khi sai, Gia sư AI khóa ngữ cảnh sẽ gợi mở manh mối trước để bạn tự tìm đáp án.
          </p>
        </div>
        <div className="rounded-xl bg-surface/15 px-4 py-2.5 text-center shrink-0">
          <div className="text-xs font-bold uppercase opacity-90">Câu đúng</div>
          <div className="font-heading text-2xl font-black tabular-nums">
            {correctCount}/{exercises.length}
          </div>
        </div>
      </div>

      <Tabs value={partFilter} onValueChange={setPartFilter}>
        <TabsList className="flex flex-wrap h-auto gap-1 bg-muted p-1 rounded-xl w-fit">
          {PART_FILTERS.map((f) => (
            <TabsTrigger key={f.id} value={f.id} className="rounded-lg font-heading font-bold text-xs sm:text-sm">
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorAlert title="Lỗi tải bài đọc TOEIC" message={loadError} onRetry={loadExercises} />
      ) : (
        <div className="flex flex-col gap-5">
          {exercises.map((item) => {
            const result = resultsMap[item.id];
            const selected = selectedMap[item.id];

            if (item.isLocked) {
              return (
                <Card key={item.id} className="border-accent-edge/40 bg-accent-soft/40">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="accent" size="sm">PRO · {item.toeic_part}</Badge>
                      <Lock className="size-4 text-accent" />
                    </div>
                    <CardTitle className="mt-1 flex items-center gap-2">
                      <Crown className="size-5 text-accent" />
                      <span>{item.question_text}</span>
                    </CardTitle>
                    <CardDescription>Nâng cấp gói PRO để mở khóa các bài đọc hiểu Part 7 đa đoạn.</CardDescription>
                  </CardHeader>
                  {onOpenPayment && (
                    <CardContent>
                      <Button variant="accent" size="sm" onClick={onOpenPayment}>
                        Mở khóa PRO
                      </Button>
                    </CardContent>
                  )}
                </Card>
              );
            }

            return (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Badge variant="brand" size="sm">{item.toeic_part || 'READING'}</Badge>
                      <Badge variant="outline" size="sm">{item.question_type}</Badge>
                      {item.grammar_point && (
                        <span className="text-xs font-semibold text-ink-muted">{item.grammar_point}</span>
                      )}
                    </div>
                    <Badge variant="secondary" size="sm">{item.cefr_level || 'B1'}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={cn('grid gap-5', item.passage ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1')}>
                    {item.passage && (
                      <div className="lg:col-span-6 rounded-2xl border-2 border-line bg-sunken p-4 flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-brand-ink font-heading font-extrabold text-sm">
                          <FileText className="size-4" />
                          <span>{item.passage.title}</span>
                        </div>
                        <p className="text-sm text-ink whitespace-pre-line leading-relaxed">{item.passage.content}</p>
                      </div>
                    )}

                    <div className={cn('flex flex-col gap-4', item.passage ? 'lg:col-span-6' : '')}>
                      <h2 className="font-heading text-base sm:text-lg font-extrabold text-ink leading-snug">
                        {item.question_text}
                      </h2>

                      {Array.isArray(item.options) && (
                        <div className="flex flex-col gap-2.5">
                          {item.options.map((opt) => (
                            <Button
                              key={opt}
                              variant={selected === opt ? 'brand' : 'outline'}
                              className="justify-start h-auto py-3 px-4 text-left whitespace-normal"
                              disabled={submittingId === item.id}
                              onClick={() => handleSelectOption(item, opt)}
                            >
                              {opt}
                            </Button>
                          ))}
                        </div>
                      )}

                      {result && (
                        <div
                          className={cn(
                            'rounded-2xl border-2 p-4 flex flex-col gap-2.5',
                            result.isCorrect
                              ? 'border-success-line bg-success-soft text-success-ink'
                              : 'border-danger-line bg-danger-soft text-danger-ink'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 font-heading font-extrabold text-sm">
                              <CheckCircle2 className="size-4" />
                              <span>{result.isCorrect ? 'Chính xác!' : `Chưa đúng (Đáp án: ${result.correctAnswer})`}</span>
                            </div>
                            {!result.isCorrect && (
                              <Button size="xs" variant="brand" onClick={() => openSocraticTutor(item, 'SOCRATIC')}>
                                <Sparkles data-icon="inline-start" />
                                <span>Hỏi Gia sư AI (Socratic)</span>
                              </Button>
                            )}
                          </div>
                          {result.explanation && <p className="text-xs leading-relaxed">{result.explanation}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
