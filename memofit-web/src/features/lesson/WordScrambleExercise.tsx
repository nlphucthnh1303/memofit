import React, { useState, useEffect } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface WordScrambleExerciseProps {
  sentence: string;
  vietnameseMeaning?: string;
  onAnswer: (isCorrect: boolean, userAnswer: string) => void;
}

export const WordScrambleExercise: React.FC<WordScrambleExerciseProps> = ({
  sentence,
  vietnameseMeaning,
  onAnswer
}) => {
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
    <div className="flex flex-col justify-between h-full max-w-lg mx-auto py-2 px-2 space-y-6">
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
          BƯỚC 3A: SẮP XẾP CÂU HOÀN CHỈNH
        </span>
        {vietnameseMeaning && (
          <h3 className="text-base font-bold text-slate-800 leading-snug">
            "{vietnameseMeaning}"
          </h3>
        )}
      </div>

      <div className="min-h-[100px] p-4 bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-wrap gap-2 items-center justify-center">
        {selectedWords.length === 0 ? (
          <span className="text-xs text-slate-400 font-medium">Chạm vào các từ bên dưới để ghép câu</span>
        ) : (
          selectedWords.map((word, idx) => (
            <motion.button
              key={`${word}-${idx}`}
              layout
              onClick={() => handleDeselectWord(word, idx)}
              className="px-3.5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-emerald-700 transition"
            >
              {word}
            </motion.button>
          ))
        )}
      </div>

      <div className="flex flex-wrap gap-2 justify-center py-2">
        {availableWords.map((word, idx) => (
          <motion.button
            key={`${word}-${idx}`}
            layout
            onClick={() => handleSelectWord(word, idx)}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl shadow-2xs hover:border-emerald-400 transition"
          >
            {word}
          </motion.button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleReset}
          className="p-3 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          title="Xếp lại từ đầu"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          onClick={handleCheck}
          disabled={selectedWords.length === 0}
          className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          <Check className="w-4 h-4" />
          <span>Kiểm tra đáp án</span>
        </button>
      </div>
    </div>
  );
};
