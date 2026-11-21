import React, { useState } from 'react';
import { Volume2, RotateCw, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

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

export const FlashcardDeckStep: React.FC<FlashcardDeckStepProps> = ({
  vocabularies,
  onComplete
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = vocabularies[currentIndex] || {
    word: 'Collaboration',
    pos: 'noun',
    ipa: '/kəˌlæb.əˈreɪ.ʃən/',
    meaning: 'Sự hợp tác, cùng nhau làm việc',
    example_sentence: 'Successful collaboration requires open communication and shared goals.',
    example_meaning: 'Sự hợp tác thành công đòi hỏi sự giao tiếp cởi mở và mục tiêu chung.'
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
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

  return (
    <div className="flex flex-col items-center justify-between h-full max-w-md mx-auto py-4 px-2 space-y-6">
      <div className="text-center space-y-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          BƯỚC 1: KHỞI ĐỘNG TỪ VỰNG ({currentIndex + 1}/{Math.max(vocabularies.length, 1)})
        </span>
        <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">Chạm vào thẻ để lật xem nghĩa tiếng Việt</h3>
      </div>

      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full h-80 cursor-pointer [perspective:1000px]"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative w-full h-full rounded-2xl shadow-xs [transform-style:preserve-3d] border border-slate-200 dark:border-slate-800"
        >
          <div className="absolute inset-0 w-full h-full bg-white dark:bg-slate-900 rounded-2xl p-6 flex flex-col justify-between items-center text-center [backface-visibility:hidden]">
            <div className="w-full flex justify-between items-center text-xs text-slate-400">
              <span className="font-mono text-[11px] uppercase tracking-wider">{currentCard.pos?.toUpperCase() || 'VOCAB'}</span>
              <button
                onClick={handleSpeak}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
                title="Phát âm"
              >
                <Volume2 className="w-4 h-4 text-emerald-600" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{currentCard.word}</h2>
              {currentCard.ipa && (
                <p className="font-mono text-xs text-slate-400">{currentCard.ipa}</p>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Chạm để lật nghĩa</span>
            </div>
          </div>

          <div className="absolute inset-0 w-full h-full bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between items-center text-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Ý NGHĨA & NGỮ CẢNH
            </span>

            <div className="space-y-3">
              <h3 className="text-xl font-bold text-white">{currentCard.meaning}</h3>
              {currentCard.example_sentence && (
                <div className="p-3 bg-white/5 rounded-xl text-xs text-slate-300 leading-relaxed font-serif text-left">
                  <p className="italic">"{currentCard.example_sentence}"</p>
                  {currentCard.example_meaning && (
                    <p className="mt-1 text-slate-400 not-italic font-sans text-[11px]">
                      {currentCard.example_meaning}
                    </p>
                  )}
                </div>
              )}
            </div>

            <span className="text-[10px] text-slate-400">Ghi nhớ cách phát âm và cấu trúc câu</span>
          </div>
        </motion.div>
      </div>

      <button
        onClick={handleNext}
        className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition"
      >
        <span>
          {currentIndex < vocabularies.length - 1
            ? 'Từ tiếp theo'
            : 'Đã thuộc từ này, tiếp tục'}
        </span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
