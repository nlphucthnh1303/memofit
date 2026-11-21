import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, RefreshCw } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';
import { learningService, type StageSessionData } from '../../services/learningService';
import { FlashcardDeckStep } from './FlashcardDeckStep';
import { InteractiveReadingStep } from './InteractiveReadingStep';
import { WordScrambleExercise } from './WordScrambleExercise';
import { AiTutorDrawer, type AiTutorFeedback } from './AiTutorDrawer';
import { VictorySummaryView } from './VictorySummaryView';
import { Skeleton } from '../../components/feedback/Skeleton';
import { useToast } from '../../components/feedback/ToastContainer';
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

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col justify-between max-w-2xl mx-auto w-full shadow-2xl">
      <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-white">
        <button
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentStep === step
                    ? 'w-8 bg-emerald-500'
                    : currentStep > step
                    ? 'w-4 bg-emerald-300'
                    : 'w-4 bg-slate-200'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-bold text-slate-400 ml-2">
            Bước {currentStep}/3
          </span>
        </div>

        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {isLoading && (
          <div className="space-y-6 py-12 max-w-md mx-auto">
            <Skeleton className="h-6 w-32 mx-auto rounded-full" />
            <Skeleton className="h-72 w-full rounded-3xl" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        )}

        {!isLoading && isFinished && (
          <VictorySummaryView
            score={completionScore ?? 100}
            streak={streak}
            onFinish={onClose}
          />
        )}

        {!isLoading && !isFinished && currentStep === 1 && (
          <FlashcardDeckStep
            vocabularies={sessionData?.vocabularies || []}
            onComplete={() => setCurrentStep(2)}
          />
        )}

        {!isLoading && !isFinished && currentStep === 2 && (
          <InteractiveReadingStep
            passage={sessionData?.reading_passage || null}
            vocabularies={sessionData?.vocabularies || []}
            onComplete={() => setCurrentStep(3)}
          />
        )}

        {!isLoading && !isFinished && currentStep === 3 && (
          <div className="h-full flex flex-col justify-between">
            {hasScramble && !scrambleDone ? (
              <WordScrambleExercise
                sentence={sessionData!.vocabularies[0].example_sentence!}
                vietnameseMeaning={sessionData!.vocabularies[0].example_meaning}
                onAnswer={handleScrambleAnswer}
              />
            ) : currentQ ? (
              <div className="flex flex-col justify-between h-full max-w-lg mx-auto py-2 px-2 space-y-6">
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
                    BƯỚC 3B: THỬ THÁCH TRẮC NGHIỆM
                  </span>
                  <h3 className="text-base font-bold text-slate-900 leading-relaxed">
                    {currentQ.question_text}
                  </h3>
                </div>

                <div className="space-y-3">
                  {currentQ.options?.map((opt: string) => {
                    const isSelected = selectedAnswer === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => setSelectedAnswer(opt)}
                        className={`w-full p-4 rounded-2xl border text-left text-sm font-semibold transition-all flex items-center justify-between ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 shadow-sm'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span>{opt}</span>
                        {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>

                {completionError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-2">
                    <p className="text-xs font-semibold text-rose-700">{completionError}</p>
                    <button
                      onClick={() => handleCompleteAll()}
                      disabled={isCompleting}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isCompleting ? 'animate-spin' : ''}`} />
                      <span>Thử lại hoàn thành</span>
                    </button>
                  </div>
                )}

                <button
                  onClick={() => handleMultipleChoiceCheck(currentQ)}
                  disabled={!selectedAnswer || isCompleting || completionError !== null || completionScore !== null}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md transition disabled:opacity-50"
                >
                  {isCompleting ? 'Đang hoàn tất...' : 'Kiểm tra đáp án'}
                </button>
              </div>
            ) : (
              <div className="text-center py-12 space-y-4">
                <Sparkles className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">Bạn đã hoàn thành các câu hỏi của ải này</h3>

                {completionError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-2 max-w-sm mx-auto">
                    <p className="text-xs font-semibold text-rose-700">{completionError}</p>
                  </div>
                )}

                <button
                  onClick={() => handleCompleteAll()}
                  disabled={isCompleting}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {isCompleting && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{completionError ? 'Thử lại hoàn thành' : 'Xem kết quả tổng kết'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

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
