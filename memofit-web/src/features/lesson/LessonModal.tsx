import React, { useState, useEffect } from 'react';
import { X, Check, CheckCircle2, Sparkles, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../stores/gameStore';
import { learningService, type StageSessionData } from '../../services/learningService';
import { FlashcardDeckStep } from './FlashcardDeckStep';
import { InteractiveReadingStep } from './InteractiveReadingStep';
import { WordScrambleExercise } from './WordScrambleExercise';
import { AiTutorDrawer, type AiTutorFeedback } from './AiTutorDrawer';
import { VictorySummaryView } from './VictorySummaryView';
import { Skeleton } from '../../components/feedback/Skeleton';
import { useToast } from '../../components/feedback/ToastContainer';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { FormError } from '../../components/ui/FormError';
import { LessonFooter, StepHeading } from './LessonFooter';
import { type ApiError } from '../../services/apiClient';

interface LessonModalProps {
  nodeId: string;
  title: string;
  onClose: () => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({ nodeId, title, onClose }) => {
  const { streak, refreshStreak } = useGameStore();
  const { showToast } = useToast();

  const [sessionData, setSessionData] = useState<StageSessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [scrambleDone, setScrambleDone] = useState(false);

  const [correctCount, setCorrectCount] = useState(0);
  const [hasErrorOnCurrent, setHasErrorOnCurrent] = useState(false);

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [completionScore, setCompletionScore] = useState<number | null>(null);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [tutorFeedback, setTutorFeedback] = useState<AiTutorFeedback | null>(null);
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [lastUserAnswer, setLastUserAnswer] = useState('');
  const [lastCorrectAnswer, setLastCorrectAnswer] = useState('');
  const [showCorrectFlash, setShowCorrectFlash] = useState(false);

  useEffect(() => {
    if (!showCorrectFlash) return;
    const timer = setTimeout(() => setShowCorrectFlash(false), 1100);
    return () => clearTimeout(timer);
  }, [showCorrectFlash]);

  useEffect(() => {
    const fetchSession = async () => {
      setIsLoading(true);
      try {
        const data = await learningService.startStageSession(nodeId);
        setSessionData(data);
      } catch (err) {
        const apiError = err as ApiError;
        showToast(apiError?.message || 'Không thể tải bài học', 'error');
        setSessionData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSession();
  }, [nodeId, title, showToast]);

  const hasScramble = Boolean(sessionData?.vocabularies?.[0]?.example_sentence);
  const totalQuestions = (hasScramble ? 1 : 0) + (sessionData?.questions?.length || 0);

  const calculateFinalScore = (additionalCorrect: number = 0) => {
    const finalCorrect = correctCount + additionalCorrect;
    if (totalQuestions === 0) return 100;
    return Math.max(0, Math.min(100, Math.round((finalCorrect / totalQuestions) * 100)));
  };

  const handleCompleteAll = async (scoreToSubmit?: number) => {
    const score = completionScore !== null ? completionScore : (scoreToSubmit ?? calculateFinalScore());
    setCompletionScore(score);
    setIsCompleting(true);
    setCompletionError(null);

    try {
      await learningService.completeStageSession(nodeId, score);
    } catch (err) {
      const apiError = err as ApiError;
      setCompletionError(apiError?.message || 'Không thể hoàn thành bài học. Vui lòng thử lại.');
      setIsCompleting(false);
      return;
    }

    try {
      await refreshStreak();
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể cập nhật chuỗi ngày học', 'error');
    }

    setIsCompleting(false);
    setIsFinished(true);
  };

  const handleScrambleAnswer = async (isCorrect: boolean, userAnswer: string) => {
    const sentence = sessionData?.vocabularies?.[0]?.example_sentence || '';
    if (isCorrect) {
      const added = hasErrorOnCurrent ? 0 : 1;
      if (!hasErrorOnCurrent) {
        setCorrectCount((prev) => prev + 1);
      }
      setHasErrorOnCurrent(false);
      setShowCorrectFlash(true);
      setScrambleDone(true);

      if (!sessionData?.questions || sessionData.questions.length === 0) {
        const score = calculateFinalScore(added);
        setCompletionScore(score);
        handleCompleteAll(score);
      }
    } else {
      setHasErrorOnCurrent(true);
      setLastUserAnswer(userAnswer);
      setLastCorrectAnswer(sentence);
      setIsTutorOpen(true);
      setIsTutorLoading(true);

      try {
        const fb = await learningService.analyzeError('Sắp xếp câu tiếng Anh hoàn chỉnh', userAnswer, sentence);
        setTutorFeedback(fb);
      } catch (err) {
        const apiError = err as ApiError;
        setTutorFeedback({
          explanation: apiError?.message || 'Không thể kết nối đến gia sư AI. Vui lòng thử lại.',
          error_pattern: apiError?.code || 'Lỗi AI'
        });
      } finally {
        setIsTutorLoading(false);
      }
    }
  };

  const handleMultipleChoiceAnswer = async (isCorrect: boolean, userAnswer: string, questionText: string, correctAnswer: string) => {
    if (isCorrect) {
      const added = hasErrorOnCurrent ? 0 : 1;
      if (!hasErrorOnCurrent) {
        setCorrectCount((prev) => prev + 1);
      }
      setHasErrorOnCurrent(false);
      setShowCorrectFlash(true);

      if (practiceIndex < (sessionData?.questions.length || 1) - 1) {
        setPracticeIndex(practiceIndex + 1);
        setSelectedAnswer(null);
      } else {
        const score = calculateFinalScore(added);
        setCompletionScore(score);
        handleCompleteAll(score);
      }
    } else {
      setHasErrorOnCurrent(true);
      setLastUserAnswer(userAnswer);
      setLastCorrectAnswer(correctAnswer);
      setIsTutorOpen(true);
      setIsTutorLoading(true);

      try {
        const fb = await learningService.analyzeError(questionText, userAnswer, correctAnswer);
        setTutorFeedback(fb);
      } catch (err) {
        const apiError = err as ApiError;
        setTutorFeedback({
          explanation: apiError?.message || 'Không thể kết nối đến gia sư AI. Vui lòng thử lại.',
          error_pattern: apiError?.code || 'Lỗi AI'
        });
      } finally {
        setIsTutorLoading(false);
      }
    }
  };

  type QuestionItem = NonNullable<StageSessionData['questions']>[number];

  const handleMultipleChoiceCheck = (currentQ: QuestionItem) => {
    if (!selectedAnswer || isCompleting || completionError !== null || completionScore !== null) return;
    const isCorrect = selectedAnswer === currentQ.correct_answer;
    handleMultipleChoiceAnswer(isCorrect, selectedAnswer, currentQ.question_text, currentQ.correct_answer);
  };

  const currentQ = sessionData?.questions?.[practiceIndex];

  const answeredInPractice = (hasScramble && scrambleDone ? 1 : 0) + practiceIndex;
  const stepProgress =
    currentStep === 3 && totalQuestions > 0 ? (answeredInPractice / totalQuestions) * (100 / 3) : 0;
  const progressValue = isFinished ? 100 : Math.max(4, ((currentStep - 1) / 3) * 100 + stepProgress);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="lesson-session"
      className="fixed inset-0 z-50 bg-ground flex flex-col"
    >
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-2 flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Thoát bài học"
          className="w-10 h-10 -ml-2 shrink-0 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-sunken transition-colors"
        >
          <X className="w-6 h-6" strokeWidth={2.5} />
        </button>
        <ProgressBar value={progressValue} label="Tiến độ bài học" className="flex-1" />
        <span className="shrink-0 text-sm font-bold text-ink-soft tabular-nums">Bước {currentStep}/3</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 min-h-full flex flex-col">
          {isLoading && (
            <div className="space-y-6 py-6">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-[340px] w-full rounded-3xl" />
            </div>
          )}

          {!isLoading && isFinished && (
            <VictorySummaryView score={completionScore ?? 100} streak={streak} onFinish={onClose} />
          )}

          {!isLoading && !isFinished && currentStep === 1 && (
            <FlashcardDeckStep vocabularies={sessionData?.vocabularies || []} onComplete={() => setCurrentStep(2)} />
          )}

          {!isLoading && !isFinished && currentStep === 2 && (
            <InteractiveReadingStep
              passage={sessionData?.reading_passage || null}
              vocabularies={sessionData?.vocabularies || []}
              onComplete={() => setCurrentStep(3)}
            />
          )}

          {!isLoading && !isFinished && currentStep === 3 && (
            <div className="flex-1 flex flex-col">
              {hasScramble && !scrambleDone ? (
                <WordScrambleExercise
                  sentence={sessionData!.vocabularies[0].example_sentence!}
                  vietnameseMeaning={sessionData!.vocabularies[0].example_meaning}
                  onAnswer={handleScrambleAnswer}
                />
              ) : currentQ ? (
                <div className="flex-1 flex flex-col">
                  <StepHeading
                    context={`Bước 3 · Trắc nghiệm ${practiceIndex + 1}/${sessionData?.questions?.length || 1}`}
                    title={currentQ.question_text}
                  />

                  <div className="mt-6 flex flex-col gap-3">
                    {currentQ.options?.map((opt: string) => {
                      const isSelected = selectedAnswer === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedAnswer(opt)}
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

                  {completionError && (
                    <FormError message={completionError} className="mt-6">
                      <button
                        type="button"
                        onClick={() => handleCompleteAll()}
                        disabled={isCompleting}
                        className="self-start inline-flex items-center gap-1.5 font-bold underline underline-offset-2 disabled:opacity-50"
                      >
                        <RefreshCw className={`w-4 h-4 ${isCompleting ? 'animate-spin' : ''}`} strokeWidth={2.5} />
                        <span>Thử lại hoàn thành</span>
                      </button>
                    </FormError>
                  )}

                  <LessonFooter className="mt-8">
                    <Button
                      size="lg"
                      fullWidth
                      onClick={() => handleMultipleChoiceCheck(currentQ)}
                      disabled={!selectedAnswer || isCompleting || completionError !== null || completionScore !== null}
                    >
                      {isCompleting ? 'Đang hoàn tất...' : 'Kiểm tra đáp án'}
                    </Button>
                  </LessonFooter>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-4">
                    <div className="w-16 h-16 rounded-full bg-brand-soft text-brand flex items-center justify-center">
                      <Sparkles className="w-8 h-8" strokeWidth={2} />
                    </div>
                    <h2 className="text-xl font-extrabold text-ink">Bạn đã hoàn thành các câu hỏi của ải này</h2>
                    {completionError && <FormError message={completionError} className="w-full max-w-sm text-left" />}
                  </div>
                  <LessonFooter>
                    <Button size="lg" fullWidth onClick={() => handleCompleteAll()} isLoading={isCompleting}>
                      {completionError ? 'Thử lại hoàn thành' : 'Xem kết quả tổng kết'}
                    </Button>
                  </LessonFooter>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showCorrectFlash && !isTutorOpen && (
          <motion.div
            role="status"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[54] bg-success-soft border-t-2 border-success-line"
          >
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-success text-white dark:text-ground flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" strokeWidth={2.75} />
              </span>
              <span className="text-2xl font-extrabold text-success-ink">Chính xác!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AiTutorDrawer
        isOpen={isTutorOpen}
        userAnswer={lastUserAnswer}
        correctAnswer={lastCorrectAnswer}
        feedback={tutorFeedback}
        isLoading={isTutorLoading}
        onContinue={() => setIsTutorOpen(false)}
      />
    </div>
  );
};
