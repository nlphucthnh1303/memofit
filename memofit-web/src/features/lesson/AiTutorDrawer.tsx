import React from 'react';
import { Sparkles, ArrowRight, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface AiTutorFeedback {
  explanation: string;
  error_pattern?: string;
  suggestion?: string;
}

interface AiTutorDrawerProps {
  isOpen: boolean;
  userAnswer: string;
  correctAnswer: string;
  feedback: AiTutorFeedback | null;
  isLoading: boolean;
  onContinue: () => void;
}

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  isOpen,
  userAnswer,
  correctAnswer,
  feedback,
  isLoading,
  onContinue
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 pointer-events-auto"
            onClick={onContinue}
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-xl bg-white rounded-t-3xl shadow-2xl border-t border-rose-200 p-6 z-10 pointer-events-auto space-y-4"
          >
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
              <span>Chưa chính xác! Cùng gia sư Gemini AI xem lại nhé:</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-2xl">
                <span className="block text-slate-400 font-medium mb-1">Bạn đã chọn:</span>
                <span className="font-bold text-rose-700">{userAnswer || '(Để trống)'}</span>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-2xl">
                <span className="block text-slate-400 font-medium mb-1">Đáp án đúng:</span>
                <span className="font-bold text-emerald-700">{correctAnswer}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  GIA SƯ AI PHÂN TÍCH
                </span>
                {feedback?.error_pattern && (
                  <span className="ml-auto px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-semibold text-[10px]">
                    {feedback.error_pattern}
                  </span>
                )}
              </div>

              {isLoading ? (
                <div className="flex items-center gap-2 py-2 text-xs text-slate-400">
                  <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <span>Gia sư AI đang viết giải thích chi tiết...</span>
                </div>
              ) : (
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {feedback?.explanation || ''}
                </p>
              )}

              {feedback?.suggestion && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200 text-xs text-amber-800">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="font-medium italic">{feedback.suggestion}</span>
                </div>
              )}
            </div>

            <button
              onClick={onContinue}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 transition"
            >
              <span>Đã hiểu, tiếp tục bài học</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
