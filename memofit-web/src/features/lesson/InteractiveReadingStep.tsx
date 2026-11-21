import React, { useState } from 'react';
import { Volume2, ArrowRight, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type FlashcardItem } from './FlashcardDeckStep';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LessonFooter, StepHeading } from './LessonFooter';

export interface ReadingPassageData {
  id?: number;
  title: string;
  content: string;
  level?: string;
  audio_url?: string;
}

interface InteractiveReadingStepProps {
  passage: ReadingPassageData | null;
  vocabularies: FlashcardItem[];
  onComplete: () => void;
}

const normalizeWord = (text: string) =>
  text.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').trim().toLowerCase();

export const InteractiveReadingStep: React.FC<InteractiveReadingStepProps> = ({ passage, vocabularies, onComplete }) => {
  const [selectedWord, setSelectedWord] = useState<FlashcardItem | null>(null);

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const continueButton = (
    <LessonFooter>
      <Button size="lg" fullWidth onClick={onComplete}>
        <span>Luyện tập kiểm tra (Bước 3)</span>
        <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
      </Button>
    </LessonFooter>
  );

  if (!passage || !passage.content) {
    return (
      <div className="flex flex-col min-h-full">
        <StepHeading context="Bước 2 · Đọc hiểu ngữ cảnh" title="Ải này chưa có bài đọc" />
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
          <div className="w-16 h-16 rounded-full bg-sunken flex items-center justify-center text-ink-muted mb-4">
            <FileText className="w-8 h-8" strokeWidth={2} />
          </div>
          <p className="text-[15px] text-ink-soft max-w-sm">Bạn có thể chuyển thẳng sang phần luyện tập.</p>
        </div>
        {continueButton}
      </div>
    );
  }

  const words = passage.content.split(' ');

  return (
    <div className="flex flex-col min-h-full">
      <StepHeading
        context="Bước 2 · Đọc hiểu ngữ cảnh"
        title={passage.title}
        aside={passage.level ? <Badge variant="brand" className="mt-1 shrink-0">{passage.level}</Badge> : undefined}
      />
      <p className="mt-2 text-[15px] text-ink-soft">Chạm vào từ được tô màu để xem nghĩa.</p>

      <div className="mt-6 text-[18px] leading-[1.9] text-ink">
        <p>
          {words.map((w, idx) => {
            const clean = normalizeWord(w);
            const found = vocabularies.find((v) => v.word.toLowerCase() === clean);
            return (
              <span key={idx}>
                {found ? (
                  <button
                    type="button"
                    onClick={() => setSelectedWord(found)}
                    className={`inline px-1.5 py-px rounded-lg font-bold border-b-[3px] transition-colors ${
                      selectedWord?.word === found.word
                        ? 'bg-brand text-on-brand border-brand-edge'
                        : 'bg-brand-soft text-brand-ink border-brand-line hover:brightness-95'
                    }`}
                  >
                    {w}
                  </button>
                ) : (
                  <span>{w}</span>
                )}{' '}
              </span>
            );
          })}
        </p>
      </div>

      <div className="flex-1 min-h-6" />

      <AnimatePresence>
        {selectedWord && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="mt-6 rounded-2xl border-2 border-brand-line bg-brand-soft p-4 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg font-extrabold text-ink">{selectedWord.word}</span>
                {selectedWord.pos && <Badge variant="outline" size="sm">{selectedWord.pos}</Badge>}
                <button
                  type="button"
                  onClick={() => handleSpeak(selectedWord.word)}
                  aria-label="Phát âm"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-ink hover:bg-surface transition"
                >
                  <Volume2 className="w-5 h-5" strokeWidth={2.5} />
                </button>
              </div>
              <p className="text-[15px] font-semibold text-ink-soft mt-1">{selectedWord.meaning}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedWord(null)}
              aria-label="Đóng"
              className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface transition"
            >
              <X className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {continueButton}
    </div>
  );
};
