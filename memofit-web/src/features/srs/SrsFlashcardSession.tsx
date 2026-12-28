import React, { useState, useEffect, useCallback } from 'react';
import { SpeakerHigh, ArrowClockwise, X, ArrowsClockwise } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';
import { srsService, calculateSm2Interval, type SrsDueItem } from '../../services/srsService';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { FormError } from '../../components/ui/FormError';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { IconButton } from '../../components/ui/IconButton';
import { LinkButton } from '../../components/ui/LinkButton';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { useSpeech } from '../../hooks/useSpeech';
import srsRatings from '../../content/srsRatings.json';

interface SrsFlashcardSessionProps {
  items: SrsDueItem[];
  maxIntervalDays?: number;
  onFinish: () => void;
}

const toneClass: Record<string, string> = {
  danger: 'text-danger-ink',
  accent: 'text-accent-ink',
  brand: 'text-brand-ink',
  success: 'text-success-ink'
};

const ratingOptions = srsRatings;

export const SrsFlashcardSession: React.FC<SrsFlashcardSessionProps> = ({ items, maxIntervalDays, onFinish }) => {
  const { showToast } = useToast();
  const { speak } = useSpeech();
  const [sessionQueue, setSessionQueue] = useState<SrsDueItem[]>(items);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [failedRating, setFailedRating] = useState<number | null>(null);

  useEffect(() => {
    setSessionQueue(items);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [items]);

  const currentItem = sessionQueue[currentIndex];
  const vocab = currentItem?.vocabularies;
  const imgSrc = resolveAssetUrl(vocab?.image_url);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (vocab?.word) {
      speak(vocab.word, 1, vocab.audio_url);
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

    const shouldRepeatInSession = rating === 1;
    const nextLength = shouldRepeatInSession ? sessionQueue.length + 1 : sessionQueue.length;

    if (shouldRepeatInSession) {
      const requeuedItem: SrsDueItem = {
        ...currentItem,
        repetitions: 0,
        interval_days: 1
      };
      setSessionQueue((prev) => [...prev, requeuedItem]);
    }

    if (currentIndex < nextLength - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onFinish();
    }
  }, [currentItem, isSubmitting, currentIndex, sessionQueue.length, onFinish, showToast]);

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
        <h2 className="text-lg font-extrabold text-ink">Bạn đã ôn xong phiên này</h2>
        <Button onClick={onFinish}>Quay lại</Button>
      </div>
    );
  }

  const intervalFor = (rating: number) =>
    calculateSm2Interval(currentItem.repetitions, currentItem.interval_days, currentItem.ease_factor, rating, maxIntervalDays);

  const toggleFlip = () => setIsFlipped((prev) => !prev);

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <IconButton size="md" label="Kết thúc phiên ôn tập" className="-ml-1.5" onClick={onFinish}>
          <X className="size-5" />
        </IconButton>
        <ProgressBar value={(currentIndex / sessionQueue.length) * 100} label="Tiến độ phiên ôn tập" className="flex-1" />
        <span className="shrink-0 text-xs font-semibold text-ink-soft tabular-nums">
          {currentIndex + 1}/{sessionQueue.length}
        </span>
      </div>

      <h2 className="text-xl font-extrabold tracking-tight text-ink">Bạn còn nhớ nghĩa của từ này?</h2>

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
        className="flip-scene w-full min-h-[340px] rounded-2xl"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flip-inner relative w-full min-h-[340px]"
        >
          <div className="flip-face absolute inset-0 rounded-2xl bg-surface border-2 border-line p-6 flex flex-col items-center justify-between text-center">
            <div className="w-full flex items-center justify-between">
              <Badge variant="outline" size="sm">{vocab.pos || 'từ vựng'}</Badge>
              <IconButton variant="soft" size="md" label="Phát âm" onClick={handleSpeak}>
                <SpeakerHigh />
              </IconButton>
            </div>
            <div className="space-y-2 px-2 flex flex-col items-center">
              {imgSrc && (
                <img
                  src={imgSrc}
                  alt={vocab.word}
                  className="size-20 rounded-2xl border border-line object-cover bg-primary-soft/40"
                />
              )}
              <h3 data-testid="flashcard-word" className="font-heading text-3xl sm:text-[40px] font-extrabold tracking-tight text-ink break-words">
                {vocab.word}
              </h3>
              {vocab.ipa && <p className="text-sm font-mono text-ink-muted">{vocab.ipa}</p>}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <ArrowClockwise className="w-3.5 h-3.5" />
              <span>Chạm để lật đáp án (Space)</span>
            </div>
          </div>

          <div className="flip-face flip-back absolute inset-0 rounded-2xl bg-surface border-2 border-brand-line p-6 flex flex-col items-center justify-between text-center">
            <span className="text-xs font-bold text-ink-muted">Ý nghĩa tiếng Việt</span>
            <div className="space-y-4 w-full">
              <h3 className="text-2xl font-extrabold leading-tight text-ink">{vocab.meaning}</h3>
              {vocab.example_sentence && (
                <div className="rounded-xl bg-surface border border-line p-4 text-left">
                  <p className="text-base leading-relaxed text-ink">{vocab.example_sentence}</p>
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
          <LinkButton tone="inherit" className="self-start underline" onClick={handleRetry} disabled={isSubmitting}>
            <ArrowsClockwise className={isSubmitting ? 'animate-spin' : ''} />
            <span>Thử lại</span>
          </LinkButton>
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
                <ChoiceCard
                  key={option.rating}
                  variant="raised"
                  semantics="plain"
                  onClick={() => handleRate(option.rating)}
                  disabled={isSubmitting}
                  className="h-14 flex flex-col items-center justify-center gap-0.5 text-center"
                >
                  <span className={`font-heading text-sm font-extrabold ${toneClass[option.tone]}`}>{option.label}</span>
                  <span className="text-xs text-ink-muted tabular-nums">{intervalFor(option.rating)} ngày</span>
                </ChoiceCard>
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
