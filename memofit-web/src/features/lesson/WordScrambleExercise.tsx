import React, { useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../../components/ui/Button';
import { LessonFooter, StepHeading } from './LessonFooter';

interface WordScrambleExerciseProps {
  sentence: string;
  vietnameseMeaning?: string;
  onAnswer: (isCorrect: boolean, userAnswer: string) => void;
}

const chipClass =
  'press press-sm h-11 px-4 rounded-xl border-2 border-line bg-surface text-[15px] font-semibold text-ink hover:bg-sunken';

export const WordScrambleExercise: React.FC<WordScrambleExerciseProps> = ({ sentence, vietnameseMeaning, onAnswer }) => {
  const originalWords = sentence.split(' ').filter(Boolean);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);

  useEffect(() => {
    const shuffled = [...originalWords].sort(() => 0.5 - Math.random());
    setAvailableWords(shuffled);
    setSelectedWords([]);
  }, [sentence]);

  const handleSelectWord = (word: string, index: number) => {
    setSelectedWords([...selectedWords, word]);
    setAvailableWords(availableWords.filter((_, i) => i !== index));
  };

  const handleDeselectWord = (word: string, index: number) => {
    setAvailableWords([...availableWords, word]);
    setSelectedWords(selectedWords.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    const shuffled = [...originalWords].sort(() => 0.5 - Math.random());
    setAvailableWords(shuffled);
    setSelectedWords([]);
  };

  const handleCheck = () => {
    const constructed = selectedWords.join(' ').trim();
    const isCorrect = constructed.toLowerCase() === sentence.trim().toLowerCase();
    onAnswer(isCorrect, constructed);
  };

  return (
    <div className="flex flex-col min-h-full">
      <StepHeading context="Bước 3 · Ghép câu" title="Sắp xếp thành câu hoàn chỉnh" />
      {vietnameseMeaning && (
        <p className="mt-4 rounded-2xl bg-sunken px-4 py-3 text-[17px] font-semibold text-ink leading-relaxed">
          {vietnameseMeaning}
        </p>
      )}

      <div
        aria-label="Câu trả lời của bạn"
        className="mt-6 min-h-[120px] p-3 rounded-2xl border-2 border-dashed border-line-strong flex flex-wrap content-start gap-2"
      >
        {selectedWords.length === 0 ? (
          <span className="m-auto text-[15px] font-medium text-ink-muted">Chạm vào các từ bên dưới để ghép câu</span>
        ) : (
          selectedWords.map((word, idx) => (
            <motion.button
              key={`${word}-${idx}`}
              layout
              type="button"
              onClick={() => handleDeselectWord(word, idx)}
              className={chipClass}
            >
              {word}
            </motion.button>
          ))
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 justify-center">
        {availableWords.map((word, idx) => (
          <motion.button
            key={`${word}-${idx}`}
            layout
            type="button"
            onClick={() => handleSelectWord(word, idx)}
            className={chipClass}
          >
            {word}
          </motion.button>
        ))}
      </div>

      <LessonFooter className="flex gap-3">
        <Button variant="secondary" size="lg" onClick={handleReset} title="Xếp lại từ đầu" aria-label="Xếp lại từ đầu" className="px-4">
          <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
        </Button>
        <Button size="lg" className="flex-1" onClick={handleCheck} disabled={selectedWords.length === 0}>
          Kiểm tra đáp án
        </Button>
      </LessonFooter>
    </div>
  );
};
