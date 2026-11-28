import React, { useState, useEffect, useCallback } from 'react';
import { Volume2, RotateCw, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { srsService, calculateSm2Interval, type SrsDueItem } from '../../services/srsService';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { FormError } from '../../components/ui/FormError';

interface SrsFlashcardSessionProps {
  items: SrsDueItem[];
  maxIntervalDays?: number;
  onFinish: () => void;
}

interface RatingOption {
  rating: number;
  shortcut: string;
  label: string;
  className: string;
}

const ratingOptions: RatingOption[] = [
  { rating: 1, shortcut: '1', label: 'Học lại', className: 'text-danger-ink' },
  { rating: 2, shortcut: '2', label: 'Khó', className: 'text-accent-ink' },
  { rating: 3, shortcut: '3', label: 'Tốt', className: 'text-brand-ink' },
  { rating: 5, shortcut: '4', label: 'Dễ', className: 'text-success-ink' }
];

export const SrsFlashcardSession: React.FC<SrsFlashcardSessionProps> = ({ items, maxIntervalDays, onFinish }) => {
  const { showToast } = useToast();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [failedRating, setFailedRating] = useState<number | null>(null);

  const currentItem = items[currentIndex];
  const vocab = currentItem?.vocabularies;

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if ('speechSynthesis' in window && vocab?.word) {
      const utterance = new SpeechSynthesisUtterance(vocab.word);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleRate = useCallback(async (rating: number) => {
    if (!currentItem || isSubmitting) return;

    setIsSubmitting(true);
    setReviewError(null);
    setFailedRating(null);

    try {
      await srsService.recordReview(currentItem.vocabulary_id, rating);
    } catch (err) {
      const apiError = err as ApiError;
      setIsSubmitting(false);
      setFailedRating(rating);
      setReviewError(apiError?.message || 'Không thể lưu kết quả ôn tập. Vui lòng thử lại.');
      return;
    }

    try {
      await useGameStore.getState().refreshStreak();
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể cập nhật chuỗi ngày học', 'error');
    }

    setIsFlipped(false);
    setIsSubmitting(false);

    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onFinish();
    }
  }, [currentItem, isSubmitting, currentIndex, items.length, onFinish, showToast]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === ' ') {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (isFlipped && !isSubmitting) {
        const matched = ratingOptions.find((opt) => opt.shortcut === event.key);
        if (matched) {
          event.preventDefault();
          handleRate(matched.rating);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFlipped, isSubmitting, handleRate]);

  const handleRetry = () => {
    if (failedRating !== null) {
      handleRate(failedRating);
    }
  };

  if (!vocab) {
    return (
      <div className="w-full max-w-xl mx-auto text-center py-16 flex flex-col items-center gap-4">
        <h2 className="text-lg font-semibold text-ink">Đã hoàn thành phiên ôn tập!</h2>
        <Button onClick={onFinish}>Quay lại trung tâm</Button>
      </div>
    );
  }

  const intervalFor = (rating: number) =>
    calculateSm2Interval(currentItem.repetitions, currentItem.interval_days, currentItem.ease_factor, rating, maxIntervalDays);

  const toggleFlip = () => setIsFlipped((prev) => !prev);

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onFinish}
          aria-label="Kết thúc phiên ôn tập"
          className="w-9 h-9 -ml-1.5 shrink-0 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-sunken transition-colors"
        >
          <X className="w-5 h-5" strokeWidth={2} />
        </button>
        <ProgressBar value={(currentIndex / items.length) * 100} label="Tiến độ phiên ôn tập" className="flex-1" />
        <span className="shrink-0 text-xs font-semibold text-ink-soft tabular-nums">
          {currentIndex + 1}/{items.length}
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold text-brand-ink">Ôn tập SM-2</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">Bạn còn nhớ nghĩa của từ này?</h2>
      </div>

      <div
        role="button"
        tabIndex={0}
        data-testid="flashcard"
        aria-label={isFlipped ? `Nghĩa của ${vocab.word}` : `Thẻ từ ${vocab.word}, chạm để lật`}
        onClick={toggleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        }}
        className="flip-scene w-full h-[320px] rounded-2xl"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flip-inner relative w-full h-full"
        >
          <div className="flip-face absolute inset-0 rounded-2xl bg-surface border border-line-strong p-6 flex flex-col items-center justify-between text-center">
            <div className="w-full flex items-center justify-between">
              <Badge variant="outline" size="sm">{vocab.pos || 'từ vựng'}</Badge>
              <button
                type="button"
                onClick={handleSpeak}
                title="Phát âm"
                aria-label="Phát âm"
                className="w-9 h-9 rounded-lg flex items-center justify-center bg-brand-soft text-brand-ink hover:brightness-95 transition"
              >
                <Volume2 className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
            <div className="space-y-2 px-2">
              <h3 data-testid="flashcard-word" className="font-serif text-4xl sm:text-[42px] font-medium tracking-tight text-ink break-words">
                {vocab.word}
              </h3>
              {vocab.ipa && <p className="text-sm font-mono text-ink-muted">{vocab.ipa}</p>}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Chạm để lật đáp án (Space)</span>
            </div>
          </div>

          <div className="flip-face flip-back absolute inset-0 rounded-2xl bg-sunken border border-brand-line p-6 flex flex-col items-center justify-between text-center">
            <span className="text-xs font-semibold text-brand-ink">Ý nghĩa tiếng Việt</span>
            <div className="space-y-4 w-full">
              <h3 className="text-2xl font-semibold leading-tight text-ink">{vocab.meaning}</h3>
              {vocab.example_sentence && (
                <div className="rounded-xl bg-surface border border-line p-4 text-left">
                  <p className="font-serif text-base leading-relaxed text-ink">{vocab.example_sentence}</p>
                  {vocab.example_meaning && <p className="mt-1.5 text-xs text-ink-soft leading-relaxed">{vocab.example_meaning}</p>}
                </div>
              )}
            </div>
            <span className="text-xs text-ink-muted">Chọn mức độ ghi nhớ bên dưới (phím 1–4)</span>
          </div>
        </motion.div>
      </div>

      {reviewError && (
        <FormError message={reviewError}>
          <button
            type="button"
            onClick={handleRetry}
            disabled={isSubmitting}
            className="self-start inline-flex items-center gap-1.5 font-semibold underline underline-offset-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} strokeWidth={2} />
            <span>Thử lại</span>
          </button>
        </FormError>
      )}

      <AnimatePresence mode="wait">
        {isFlipped ? (
          <motion.div
            key="ratings"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex flex-col gap-2.5"
          >
            <p className="text-xs font-medium text-ink-muted text-center">Mức độ ghi nhớ của bạn</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ratingOptions.map((option) => (
                <button
                  key={option.rating}
                  type="button"
                  onClick={() => handleRate(option.rating)}
                  disabled={isSubmitting}
                  className="h-14 rounded-xl border border-line-strong bg-surface hover:bg-sunken flex flex-col items-center justify-center gap-0.5 transition-colors disabled:opacity-60"
                >
                  <span className={`text-sm font-semibold ${option.className}`}>{option.label}</span>
                  <span className="text-xs text-ink-muted tabular-nums">{intervalFor(option.rating)} ngày</span>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center text-sm text-ink-muted py-3"
          >
            Lật thẻ để chọn mức độ ghi nhớ
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};
