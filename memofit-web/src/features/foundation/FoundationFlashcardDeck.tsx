import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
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
  onSpeak: (text: string, rate?: number, audioUrl?: string | null) => void;
  onSaveWord: (vocabId: number, word: string) => void;
  onRateWord?: (vocabId: number, rating: number) => Promise<void> | void;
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
  onSpeak,
  onSaveWord,
  onRateWord
}) => {
  const [deck, setDeck] = useState<FoundationVocab[]>(vocabularies);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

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
      return;
    }

    const byId = new Map(vocabularies.map((v) => [v.id, v]));
    setDeck((prev) => prev.map((item) => byId.get(item.id) || item));
  }, [vocabularies, deckIdsKey]);

  const currentVocab = deck[currentIndex] || null;

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (deck.length === 0) return;
      const clamped = (nextIndex + deck.length) % deck.length;
      setCurrentIndex(clamped);
      setIsFlipped(false);
    },
    [deck.length]
  );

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
  };

  const handleRate = useCallback(
    async (rating: number) => {
      if (!currentVocab || !onRateWord || ratingVocabId !== null) return;
      await onRateWord(currentVocab.id, rating);
      if (deck.length > 1) {
        goToIndex(currentIndex + 1);
      } else {
        setIsFlipped(false);
      }
    },
    [currentVocab, onRateWord, ratingVocabId, deck.length, goToIndex, currentIndex]
  );

  useEffect(() => {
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
        goToIndex(currentIndex - 1);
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
  }, [currentIndex, goToIndex, handleFlip, handleRate, isFlipped, onRateWord, ratingVocabId]);

  if (!currentVocab) {
    return (
      <div className="rounded-2xl border-2 border-line bg-surface p-8 text-center text-sm text-ink-muted">
        Chưa có thẻ từ vựng nào để luyện tập.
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
              <div className="flex items-center gap-1.5 flex-wrap">
                {currentVocab.pos && (
                  <Badge variant="brand" size="sm">
                    {currentVocab.pos}
                  </Badge>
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
                <Badge variant={statusMeta.variant} size="sm">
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
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {currentVocab.collocations.map((col, idx) => (
                    <Badge key={idx} variant="outline" size="sm">
                      {col.pair} · {col.meaning}
                    </Badge>
                  ))}
                </div>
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
        <Button variant="outline" size="md" onClick={() => goToIndex(currentIndex - 1)} disabled={deck.length <= 1}>
          <ArrowLeft data-icon="inline-start" />
          <span>Thẻ trước</span>
        </Button>

        <Button variant="primary" size="md" onClick={() => goToIndex(currentIndex + 1)} disabled={deck.length <= 1}>
          <span>Thẻ tiếp</span>
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
};
