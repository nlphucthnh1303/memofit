import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  CheckCircle,
  Shuffle,
  SpeakerHigh
} from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { type FoundationVocab } from '../../services/toeicService';
import { calculateSm2Interval } from '../../services/srsService';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { IconButton } from '../../components/ui/IconButton';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { getVocabStatusMeta } from './vocabStatusMeta';
import srsRatings from '../../content/srsRatings.json';

interface FoundationFlashcardDeckProps {
  vocabularies: FoundationVocab[];
  savedWordIds: Set<number>;
  savingWordId: number | null;
  ratingVocabId?: number | null;
  completeLabel?: string;
  onSpeak: (text: string, rate?: number, audioUrl?: string | null) => void;
  onSaveWord: (vocabId: number, word: string) => void;
  onRateWord?: (vocabId: number, rating: number) => Promise<boolean | void> | boolean | void;
  onComplete?: () => void;
}

const toneClass: Record<string, string> = {
  danger: 'text-danger-ink',
  accent: 'text-accent-ink',
  brand: 'text-brand-ink',
  success: 'text-success-ink'
};

const ratingOptions = srsRatings;

export const FoundationFlashcardDeck: React.FC<FoundationFlashcardDeckProps> = ({
  vocabularies,
  savedWordIds,
  savingWordId,
  ratingVocabId = null,
  completeLabel = 'Kết thúc',
  onSpeak,
  onSaveWord,
  onRateWord,
  onComplete
}) => {
  const [deck, setDeck] = useState<FoundationVocab[]>(vocabularies);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const deckIdsKey = useMemo(
    () => vocabularies.map((v) => v.id).sort((a, b) => a - b).join(','),
    [vocabularies]
  );
  const prevDeckIdsKeyRef = useRef<string>(deckIdsKey);

  useEffect(() => {
    if (prevDeckIdsKeyRef.current !== deckIdsKey) {
      prevDeckIdsKeyRef.current = deckIdsKey;
      setDeck(vocabularies);
      setCurrentIndex(0);
      setIsFlipped(false);
      setIsCompleted(false);
      return;
    }

    const byId = new Map(vocabularies.map((v) => [v.id, v]));
    setDeck((prev) => prev.map((item) => byId.get(item.id) || item));
  }, [vocabularies, deckIdsKey]);

  const currentVocab = deck[currentIndex] || null;

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (deck.length === 0) return;
      if (nextIndex >= deck.length) {
        setIsFlipped(false);
        setIsCompleted(true);
        return;
      }
      const bounded = Math.max(0, nextIndex);
      setCurrentIndex(bounded);
      setIsFlipped(false);
    },
    [deck.length]
  );

  const handleRestartDeck = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
  }, []);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleShuffle = () => {
    if (deck.length <= 1) return;
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setDeck(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
  };

  const handleRate = useCallback(
    async (rating: number) => {
      if (!currentVocab || !onRateWord || ratingVocabId !== null) return;
      const result = await onRateWord(currentVocab.id, rating);
      if (result === false) return;
      if (currentIndex < deck.length - 1) {
        goToIndex(currentIndex + 1);
      } else {
        setIsFlipped(false);
        setIsCompleted(true);
      }
    },
    [currentVocab, onRateWord, ratingVocabId, deck.length, goToIndex, currentIndex]
  );

  useEffect(() => {
    if (isCompleted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === ' ') {
        event.preventDefault();
        handleFlip();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToIndex(currentIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (currentIndex > 0) goToIndex(currentIndex - 1);
      } else if (isFlipped && onRateWord && ratingVocabId === null) {
        const matched = ratingOptions.find((opt) => opt.shortcut === event.key);
        if (matched) {
          event.preventDefault();
          handleRate(matched.rating);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, goToIndex, handleFlip, handleRate, isCompleted, isFlipped, onRateWord, ratingVocabId]);

  if (!currentVocab) {
    return (
      <div className="rounded-2xl border-2 border-line bg-surface p-8 text-center text-sm text-ink-muted">
        Chưa có thẻ từ vựng nào để luyện tập.
      </div>
    );
  }

  if (isCompleted) {
    const masteredTotal = deck.filter((v) => v.progress?.status === 'mastered').length;
    const warningTotal = deck.filter((v) => v.progress?.status === 'warning').length;
    const learningTotal = deck.filter((v) => v.progress?.status === 'learning').length;

    return (
      <div
        className="w-full max-w-xl mx-auto rounded-2xl border-2 border-line bg-surface p-6 sm:p-8 flex flex-col items-center text-center gap-6"
        data-testid="foundation-flashcard-complete"
      >
        <div className="size-16 rounded-2xl bg-success-soft text-success-ink flex items-center justify-center">
          <CheckCircle className="size-8" weight="duotone" />
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="font-heading text-xl font-extrabold text-ink m-0">
            Hoàn thành {deck.length} thẻ từ vựng
          </h2>
          <p className="text-sm text-ink-soft m-0">
            Những từ bạn chọn Học lại đã được đưa vào mục Ôn tập từ vựng để nhắc lại ngay.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full">
          <div className="rounded-xl bg-success-soft p-3">
            <div className="font-heading text-xl font-extrabold text-success-ink tabular-nums">{masteredTotal}</div>
            <div className="text-xs font-bold text-success-ink">Đã thuộc</div>
          </div>
          <div className="rounded-xl bg-sunken p-3">
            <div className="font-heading text-xl font-extrabold text-ink tabular-nums">{learningTotal}</div>
            <div className="text-xs font-bold text-ink-soft">Đang học</div>
          </div>
          <div className="rounded-xl bg-danger-soft p-3">
            <div className="font-heading text-xl font-extrabold text-danger-ink tabular-nums">{warningTotal}</div>
            <div className="text-xs font-bold text-danger-ink">Hay quên</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full">
          {onComplete && (
            <Button
              variant="brand"
              size="lg"
              className="flex-1"
              onClick={onComplete}
              data-testid="foundation-flashcard-finish-button"
            >
              <CheckCircle data-icon="inline-start" />
              <span>{completeLabel}</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="lg"
            onClick={handleRestartDeck}
            data-testid="foundation-flashcard-restart-button"
          >
            <ArrowClockwise data-icon="inline-start" />
            <span>Học lại từ đầu</span>
          </Button>
        </div>
      </div>
    );
  }

  const imgSrc = resolveAssetUrl(currentVocab.image_url);
  const isSaved = savedWordIds.has(currentVocab.id);
  const progressValue = ((currentIndex + 1) / deck.length) * 100;
  const statusMeta = getVocabStatusMeta(currentVocab.progress);
  const isRatingThis = ratingVocabId === currentVocab.id;
  const intervalFor = (rating: number) =>
    calculateSm2Interval(
      currentVocab.progress?.repetitions ?? 0,
      currentVocab.progress?.interval_days ?? 0,
      currentVocab.progress?.ease_factor ?? 2.5,
      rating
    );

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-5" data-testid="foundation-flashcard-deck">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <ProgressBar value={progressValue} label="Tiến độ Flashcard" className="flex-1" />
          <span className="shrink-0 text-xs font-extrabold text-ink-soft tabular-nums">
            Thẻ {currentIndex + 1}/{deck.length}
          </span>
        </div>
        {deck.length > 1 && (
          <Button variant="outline" size="xs" onClick={handleShuffle}>
            <Shuffle data-icon="inline-start" />
            <span>Xáo trộn</span>
          </Button>
        )}
      </div>

      <div
        role="button"
        tabIndex={0}
        data-testid="foundation-flashcard"
        aria-label={isFlipped ? `Nghĩa của ${currentVocab.word}` : `Thẻ từ ${currentVocab.word}, chạm để lật`}
        onClick={handleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            handleFlip();
          }
        }}
        className="flip-scene w-full min-h-[360px] rounded-2xl"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flip-inner relative w-full min-h-[360px]"
        >
          <div className="flip-face absolute inset-0 rounded-2xl bg-surface border-2 border-line p-6 flex flex-col items-center justify-between text-center">
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {currentVocab.pos && (
                  <span className="text-xs font-medium italic text-ink-muted">
                    {currentVocab.pos}
                  </span>
                )}
                <Badge variant={statusMeta.variant} size="sm" data-testid="vocab-status-badge">
                  {statusMeta.label}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5">
                <IconButton
                  variant="soft"
                  size="sm"
                  label={`Nghe phát âm ${currentVocab.word}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeak(currentVocab.word, 1, currentVocab.audio_url);
                  }}
                >
                  <SpeakerHigh />
                </IconButton>
                <IconButton
                  variant={isSaved ? 'soft' : 'outline'}
                  size="sm"
                  disabled={savingWordId === currentVocab.id}
                  label={isSaved ? `Đã lưu ${currentVocab.word}` : `Lưu từ ${currentVocab.word}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSaveWord(currentVocab.id, currentVocab.word);
                  }}
                >
                  <BookmarkSimple weight={isSaved ? 'fill' : 'bold'} />
                </IconButton>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 px-2 my-auto">
              {imgSrc && (
                <img
                  src={imgSrc}
                  alt={currentVocab.word}
                  className="size-24 rounded-2xl border-2 border-line object-cover bg-primary-soft/40"
                />
              )}
              <h3
                data-testid="foundation-flashcard-word"
                className="font-heading text-3xl sm:text-4xl font-black tracking-tight text-ink break-words"
              >
                {currentVocab.word}
              </h3>
              {currentVocab.ipa && <p className="text-sm font-mono text-ink-muted m-0">{currentVocab.ipa}</p>}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
              <ArrowClockwise className="size-3.5" />
              <span>Chạm để lật xem nghĩa & đánh giá ghi nhớ (Space)</span>
            </div>
          </div>

          <div className="flip-face flip-back absolute inset-0 rounded-2xl bg-surface border-2 border-brand-line p-6 flex flex-col items-center justify-between text-center">
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-extrabold text-brand-ink">Nghĩa & ngữ cảnh sử dụng</span>
              </div>
              <div className="flex items-center gap-1.5">
                <IconButton
                  variant="soft"
                  size="sm"
                  label={`Nghe phát âm ${currentVocab.word}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeak(currentVocab.word, 1, currentVocab.audio_url);
                  }}
                >
                  <SpeakerHigh />
                </IconButton>
                <IconButton
                  variant={isSaved ? 'soft' : 'outline'}
                  size="sm"
                  disabled={savingWordId === currentVocab.id}
                  label={isSaved ? `Đã lưu ${currentVocab.word}` : `Lưu từ ${currentVocab.word}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSaveWord(currentVocab.id, currentVocab.word);
                  }}
                >
                  <BookmarkSimple weight={isSaved ? 'fill' : 'bold'} />
                </IconButton>
              </div>
            </div>

            <div className="w-full flex flex-col gap-3 my-auto">
              <div>
                <span className="text-xs font-bold text-ink-muted">{currentVocab.word}</span>
                <h3 className="mt-1 text-2xl font-extrabold leading-tight text-ink">{currentVocab.meaning}</h3>
              </div>

              {currentVocab.example_sentence && (
                <div className="rounded-xl bg-sunken border border-line p-3.5 text-left flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-relaxed text-ink m-0">{currentVocab.example_sentence}</p>
                    {currentVocab.example_meaning && (
                      <p className="mt-1 text-xs text-ink-soft leading-relaxed m-0">{currentVocab.example_meaning}</p>
                    )}
                  </div>
                  <IconButton
                    size="xs"
                    label="Nghe câu ví dụ"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeak(currentVocab.example_sentence!);
                    }}
                  >
                    <SpeakerHigh />
                  </IconButton>
                </div>
              )}

              {Array.isArray(currentVocab.collocations) && currentVocab.collocations.length > 0 && (
                <p className="text-xs text-ink-soft m-0 leading-relaxed text-center">
                  {currentVocab.collocations.map((col) => `${col.pair} · ${col.meaning}`).join(' | ')}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
              <ArrowClockwise className="size-3.5" />
              <span>Chạm để quay lại mặt trước</span>
            </div>
          </div>
        </motion.div>
      </div>

      {isFlipped && onRateWord && (
        <div className="flex flex-col gap-2" data-testid="foundation-srs-ratings">
          <p className="text-xs font-semibold text-ink-muted text-center m-0">
            Đánh giá mức độ ghi nhớ (phím 1–4)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ratingOptions.map((option) => (
              <ChoiceCard
                key={option.rating}
                variant="raised"
                semantics="plain"
                disabled={isRatingThis}
                onClick={() => handleRate(option.rating)}
                className="h-14 flex flex-col items-center justify-center gap-0.5 text-center"
              >
                <span className={`font-heading text-sm font-extrabold ${toneClass[option.tone]}`}>
                  {option.label}
                </span>
                <span className="text-xs text-ink-muted tabular-nums">
                  {intervalFor(option.rating)} ngày
                </span>
              </ChoiceCard>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="md" onClick={() => goToIndex(currentIndex - 1)} disabled={currentIndex <= 0}>
          <ArrowLeft data-icon="inline-start" />
          <span>Thẻ trước</span>
        </Button>

        {currentIndex >= deck.length - 1 ? (
          <Button
            variant="brand"
            size="md"
            onClick={() => setIsCompleted(true)}
            data-testid="foundation-flashcard-complete-step"
          >
            <CheckCircle data-icon="inline-start" />
            <span>Hoàn thành</span>
          </Button>
        ) : (
          <Button variant="primary" size="md" onClick={() => goToIndex(currentIndex + 1)}>
            <span>Thẻ tiếp</span>
            <ArrowRight data-icon="inline-end" />
          </Button>
        )}
      </div>
    </div>
  );
};
