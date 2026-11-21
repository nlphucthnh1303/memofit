import React, { useEffect } from 'react';
import { Trophy, Flame, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

interface VictorySummaryViewProps {
  score: number;
  streak: number | null;
  onFinish: () => void;
}

export const VictorySummaryView: React.FC<VictorySummaryViewProps> = ({
  score,
  streak,
  onFinish
}) => {
  useEffect(() => {
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.6 }
    });
  }, []);

  return (
    <div className="flex flex-col items-center justify-between h-full max-w-md mx-auto py-8 px-4 text-center space-y-8">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 15 }}
        className="space-y-3"
      >
        <div className="w-24 h-24 rounded-full bg-amber-100 flex items-center justify-center text-amber-500 mx-auto shadow-inner ring-8 ring-amber-50">
          <Trophy className="w-12 h-12" />
        </div>

        <h1 className="text-2xl font-black text-slate-900">XUẤT SẮC HOÀN THÀNH!</h1>
        <p className="text-xs font-semibold text-slate-500">
          Bạn vừa chinh phục toàn bộ 3 bước học thông minh của ải thử thách này.
        </p>
      </motion.div>

      <div className="w-full grid grid-cols-2 gap-3">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="p-4 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-1"
        >
          <div className="flex items-center justify-center text-emerald-500 mb-1">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <span className="block text-xl font-black text-slate-900">{score}%</span>
          <span className="block text-[10px] font-bold text-slate-400 uppercase">ĐỘ CHÍNH XÁC</span>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-4 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-1"
        >
          <div className="flex items-center justify-center text-amber-500 mb-1">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <span className="block text-xl font-black text-slate-900">{streak}</span>
          <span className="block text-[10px] font-bold text-slate-400 uppercase">NGÀY LIÊN TIẾP</span>
        </motion.div>
      </div>

      <motion.button
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        onClick={onFinish}
        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-lg flex items-center justify-center gap-2 transition"
      >
        <span>Tiếp tục lộ trình</span>
        <ArrowRight className="w-5 h-5" />
      </motion.button>
    </div>
  );
};
