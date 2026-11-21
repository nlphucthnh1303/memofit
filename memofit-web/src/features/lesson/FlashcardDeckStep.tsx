import React, { useState } from 'react';
import { Volume2, RotateCw, ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LessonFooter, StepHeading } from './LessonFooter';

export interface FlashcardItem {
  id?: number;
  word: string;
  pos?: string;
  ipa?: string;
  meaning: string;
  example_sentence?: string;
  example_meaning?: string;
}

interface FlashcardDeckStepProps {
  vocabularies: FlashcardItem[];
  onComplete: () => void;
}

export const FlashcardDeckStep: React.FC<FlashcardDeckStepProps> = ({ vocabularies, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = vocabularies[currentIndex];

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentCard && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentCard.word);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < vocabularies.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete();
    }
  };

  if (!currentCard) {
    return (
      <div className="flex flex-col min-h-full">
        <StepHeading context="Bước 1 · Thẻ từ vựng" title="Ải này chưa có thẻ từ vựng" />
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
          <div className="w-16 h-16 rounded-full bg-sunken flex items-center justify-center text-ink-muted mb-4">
            <BookOpen className="w-8 h-8" strokeWidth={2} />
          </div>
          <p className="text-[15px] text-ink-soft max-w-sm">Bạn có thể chuyển sang phần đọc hiểu để tiếp tục bài học.</p>
        </div>
        <LessonFooter>
          <Button size="lg" fullWidth onClick={onComplete}>
            <span>Tiếp tục</span>
            <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
          </Button>
        </LessonFooter>
      </div>
    );
  }

  const toggleFlip = () => setIsFlipped((prev) => !prev);

  return (
    <div className="flex flex-col min-h-full">
      <StepHeading
        context={`Bước 1 · Thẻ từ vựng ${currentIndex + 1}/${vocabularies.length}`}
        title="Chạm vào thẻ để xem nghĩa"
      />

      <div className="flex-1 flex items-center py-6">
        <div
          role="button"
          tabIndex={0}
          data-testid="flashcard"
          aria-label={isFlipped ? `Nghĩa của ${currentCard.word}` : `Thẻ từ ${currentCard.word}, chạm để lật`}
          onClick={toggleFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleFlip();
            }
          }}
          className="flip-scene w-full h-[340px] rounded-3xl"
        >
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flip-inner relative w-full h-full"
          >
            <div className="flip-face absolute inset-0 rounded-3xl bg-surface border-2 border-line border-b-[6px] p-6 flex flex-col items-center justify-between text-center">
              <div className="w-full flex items-center justify-between">
                <Badge variant="neutral" size="sm">{currentCard.pos || 'từ vựng'}</Badge>
                <button
                  type="button"
                  onClick={handleSpeak}
                  title="Phát âm"
                  aria-label="Phát âm"
                  className="w-11 h-11 rounded-xl flex items-center justify-center bg-brand-soft text-brand-ink hover:brightness-95 transition"
                >
                  <Volume2 className="w-5 h-5" strokeWidth={2.5} />
                </button>
              </div>
              <div className="space-y-2 px-2">
                <h3 className="text-4xl sm:text-[44px] font-extrabold tracking-tight text-ink break-words">{currentCard.word}</h3>
                {currentCard.ipa && <p className="text-lg text-ink-muted">{currentCard.ipa}</p>}
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
                <RotateCw className="w-4 h-4" strokeWidth={2.5} />
                <span>Chạm để lật nghĩa</span>
              </div>
            </div>

            <div className="flip-face flip-back absolute inset-0 rounded-3xl bg-brand text-on-brand border-b-[6px] border-brand-edge p-6 flex flex-col items-center justify-between text-center">
              <span className="text-sm font-semibold opacity-85">Ý nghĩa và ngữ cảnh</span>
              <div className="space-y-4 w-full">
                <h3 className="text-2xl sm:text-[28px] font-extrabold leading-tight">{currentCard.meaning}</h3>
                {currentCard.example_sentence && (
                  <div className="rounded-2xl bg-black/10 dark:bg-white/20 p-4 text-left">
                    <p className="text-[15px] font-semibold leading-relaxed">{currentCard.example_sentence}</p>
                    {currentCard.example_meaning && (
                      <p className="mt-1.5 text-sm opacity-85 leading-relaxed">{currentCard.example_meaning}</p>
                    )}
                  </div>
                )}
              </div>
              <span className="text-sm opacity-80">Ghi nhớ cách phát âm và cấu trúc câu</span>
            </div>
          </motion.div>
        </div>
      </div>

      <LessonFooter>
        <Button size="lg" fullWidth onClick={handleNext}>
          <span>{currentIndex < vocabularies.length - 1 ? 'Từ tiếp theo' : 'Đã thuộc từ này, tiếp tục'}</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
        </Button>
      </LessonFooter>
    </div>
  );
};
