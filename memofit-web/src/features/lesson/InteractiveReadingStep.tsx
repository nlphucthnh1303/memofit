import React, { useState } from 'react';
import { Volume2, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type FlashcardItem } from './FlashcardDeckStep';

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

export const InteractiveReadingStep: React.FC<InteractiveReadingStepProps> = ({
  passage,
  vocabularies,
  onComplete
}) => {
  const [selectedWord, setSelectedWord] = useState<FlashcardItem | null>(null);

  const defaultPassage: ReadingPassageData = {
    title: 'Effective Workplace Communication',
    level: 'B1',
    content: `In modern business environments, clear collaboration and timely feedback are fundamental to team productivity. Every employee should understand the project agenda and respect mutual deadlines. When colleagues communicate proactively, misunderstandings are minimized, leading to sustained initiative and long-term organizational success.`
  };

  const activePassage = passage && passage.content ? passage : defaultPassage;

  const handleWordClick = (wordText: string) => {
    const cleanWord = wordText.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').trim().toLowerCase();
    const found = vocabularies.find(
      (v) => v.word.toLowerCase() === cleanWord
    );
    if (found) {
      setSelectedWord(found);
    } else {
      setSelectedWord({
        word: cleanWord,
        meaning: 'Nhấn để nghe phát âm từ vựng này',
        pos: 'word'
      });
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const words = activePassage.content.split(' ');

  return (
    <div className="flex flex-col justify-between h-full max-w-xl mx-auto py-2 px-2 space-y-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            BƯỚC 2: ĐỌC HIỂU NGỮ CẢNH
          </span>
          {activePassage.level && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[10px]">
              {activePassage.level}
            </span>
          )}
        </div>
        <h2 className="text-lg font-black text-slate-900">{activePassage.title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 leading-relaxed font-serif text-sm sm:text-base text-slate-800 dark:text-slate-200 space-y-3">
        <p>
          {words.map((w, idx) => {
            const clean = w.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').trim().toLowerCase();
            const isTarget = vocabularies.some((v) => v.word.toLowerCase() === clean);

            return (
              <span key={idx}>
                {isTarget ? (
                  <button
                    onClick={() => handleWordClick(w)}
                    className="inline px-1 py-0.5 mx-0.5 rounded-md bg-emerald-100/90 text-emerald-900 font-bold border-b-2 border-emerald-500 hover:bg-emerald-200 transition font-sans text-xs sm:text-sm"
                  >
                    {w}
                  </button>
                ) : (
                  <span>{w}</span>
                )}
                {' '}
              </span>
            );
          })}
        </p>
      </div>

      <AnimatePresence>
        {selectedWord && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="p-4 bg-white rounded-2xl border border-emerald-300 shadow-lg flex items-center justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-slate-900">{selectedWord.word}</span>
                {selectedWord.pos && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold text-[10px] uppercase">
                    {selectedWord.pos}
                  </span>
                )}
                <button
                  onClick={() => handleSpeak(selectedWord.word)}
                  className="p-1 text-slate-400 hover:text-emerald-600 transition"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs font-semibold text-slate-700 mt-1">{selectedWord.meaning}</p>
            </div>
            <button
              onClick={() => setSelectedWord(null)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={onComplete}
        className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 transition"
      >
        <span>Luyện tập kiểm tra (Bước 3)</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
