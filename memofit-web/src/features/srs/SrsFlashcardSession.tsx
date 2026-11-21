import React, { useState } from 'react';
import { Volume2, RotateCw, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { srsService, calculateSm2Interval, type SrsDueItem } from '../../services/srsService';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';

interface SrsFlashcardSessionProps {
  items: SrsDueItem[];
  maxIntervalDays?: number;
  onFinish: () => void;
}

export const SrsFlashcardSession: React.FC<SrsFlashcardSessionProps> = ({
  items,
  maxIntervalDays,
  onFinish
}) => {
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

  const handleRate = async (rating: number) => {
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
  };

  const handleRetry = () => {
    if (failedRating !== null) {
      handleRate(failedRating);
    }
  };

  if (!vocab) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Đã hoàn thành phiên ôn tập!</p>
        <button
          onClick={onFinish}
          className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs rounded-xl"
        >
          Quay lại trung tâm
        </button>
      </div>
    );
  }

  const intervalAgain = calculateSm2Interval(currentItem.repetitions, currentItem.interval_days, currentItem.ease_factor, 1, maxIntervalDays);
  const intervalHard = calculateSm2Interval(currentItem.repetitions, currentItem.interval_days, currentItem.ease_factor, 2, maxIntervalDays);
  const intervalGood = calculateSm2Interval(currentItem.repetitions, currentItem.interval_days, currentItem.ease_factor, 3, maxIntervalDays);
  const intervalEasy = calculateSm2Interval(currentItem.repetitions, currentItem.interval_days, currentItem.ease_factor, 5, maxIntervalDays);

  return (
    <div className="flex flex-col justify-between h-full max-w-md mx-auto py-4 px-2 space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          ÔN TẬP SM-2 ({currentIndex + 1}/{items.length})
        </span>
        <button onClick={onFinish} className="text-slate-400 hover:text-slate-600 p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full h-80 cursor-pointer [perspective:1000px]"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative w-full h-full rounded-2xl shadow-sm [transform-style:preserve-3d] border border-slate-200 dark:border-slate-800"
        >
          <div className="absolute inset-0 w-full h-full bg-white dark:bg-slate-900 rounded-2xl p-6 flex flex-col justify-between items-center text-center [backface-visibility:hidden]">
            <div className="w-full flex justify-between items-center text-xs text-slate-400">
              <span className="font-mono text-[11px] uppercase tracking-wider">{vocab.pos || 'VOCAB'}</span>
              <button
                onClick={handleSpeak}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
                title="Phát âm"
              >
                <Volume2 className="w-4 h-4 text-emerald-600" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{vocab.word}</h2>
              {vocab.ipa && <p className="font-mono text-xs text-slate-400">{vocab.ipa}</p>}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Chạm để lật đáp án</span>
            </div>
          </div>

          <div className="absolute inset-0 w-full h-full bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between items-center text-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Ý NGHĨA TIẾNG VIỆT
            </span>

            <div className="space-y-3">
              <h3 className="text-xl font-bold text-white">{vocab.meaning}</h3>
              {vocab.example_sentence && (
                <div className="p-3 bg-white/5 rounded-xl text-xs text-slate-300 leading-relaxed font-serif text-left">
                  <p className="italic">"{vocab.example_sentence}"</p>
                  {vocab.example_meaning && (
                    <p className="mt-1 text-slate-400 not-italic font-sans text-[11px]">
                      {vocab.example_meaning}
                    </p>
                  )}
                </div>
              )}
            </div>

            <span className="text-[10px] text-slate-400">Đánh giá mức độ ghi nhớ bên dưới</span>
          </div>
        </motion.div>
      </div>

      {reviewError && (
        <div className="w-full bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl p-3 text-center space-y-2">
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">{reviewError}</p>
          <button
            onClick={handleRetry}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {isFlipped ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full space-y-2"
          >
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
              Mức độ ghi nhớ (SM-2):
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => handleRate(1)}
                disabled={isSubmitting}
                className="py-2.5 px-2 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-slate-200 dark:border-slate-800 hover:border-rose-300 text-rose-700 dark:text-rose-400 font-bold rounded-xl text-xs flex flex-col items-center gap-0.5 transition disabled:opacity-50"
              >
                <span>Học lại</span>
                <span className="text-[10px] font-normal text-slate-400">{intervalAgain} ngày</span>
              </button>
              <button
                onClick={() => handleRate(2)}
                disabled={isSubmitting}
                className="py-2.5 px-2 bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-amber-950/30 border border-slate-200 dark:border-slate-800 hover:border-amber-300 text-amber-700 dark:text-amber-400 font-bold rounded-xl text-xs flex flex-col items-center gap-0.5 transition disabled:opacity-50"
              >
                <span>Khó</span>
                <span className="text-[10px] font-normal text-slate-400">{intervalHard} ngày</span>
              </button>
              <button
                onClick={() => handleRate(3)}
                disabled={isSubmitting}
                className="py-2.5 px-2 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 text-emerald-700 dark:text-emerald-400 font-bold rounded-xl text-xs flex flex-col items-center gap-0.5 transition disabled:opacity-50"
              >
                <span>Tốt</span>
                <span className="text-[10px] font-normal text-slate-400">{intervalGood} ngày</span>
              </button>
              <button
                onClick={() => handleRate(5)}
                disabled={isSubmitting}
                className="py-2.5 px-2 bg-white dark:bg-slate-900 hover:bg-cyan-50 dark:hover:bg-cyan-950/30 border border-slate-200 dark:border-slate-800 hover:border-cyan-300 text-cyan-700 dark:text-cyan-400 font-bold rounded-xl text-xs flex flex-col items-center gap-0.5 transition disabled:opacity-50"
              >
                <span>Dễ</span>
                <span className="text-[10px] font-normal text-slate-400">{intervalEasy} ngày</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="w-full text-center py-3 text-xs font-medium text-slate-400">
            Lật thẻ để kích hoạt thanh đánh giá độ nhớ
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
