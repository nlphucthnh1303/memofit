import React, { useEffect } from 'react';
import { Flame, ArrowRight, Target, Award } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Button } from '../../components/ui/Button';
import { LessonFooter } from './LessonFooter';

interface VictorySummaryViewProps {
  score: number;
  streak: number | null;
  onFinish: () => void;
}

interface ResultTileProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: 'brand' | 'accent';
  delay: number;
}

const ResultTile: React.FC<ResultTileProps> = ({ label, value, icon, tone, delay }) => (
  <motion.div
    initial={{ y: 16, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ delay, duration: 0.3 }}
    className={`rounded-2xl border-2 overflow-hidden ${tone === 'brand' ? 'border-brand bg-brand' : 'border-accent bg-accent'}`}
  >
    <div className={`px-3 py-1.5 text-sm font-bold text-center ${tone === 'brand' ? 'text-on-brand' : 'text-on-accent'}`}>{label}</div>
    <div className="bg-surface rounded-t-xl py-5 flex items-center justify-center gap-2">
      <span className={tone === 'brand' ? 'text-brand' : 'text-accent'}>{icon}</span>
      <span className="text-[28px] font-extrabold text-ink leading-none">{value}</span>
    </div>
  </motion.div>
);

export const VictorySummaryView: React.FC<VictorySummaryViewProps> = ({ score, streak, onFinish }) => {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const styles = getComputedStyle(document.documentElement);
    const brand = styles.getPropertyValue('--mf-brand').trim();
    const accent = styles.getPropertyValue('--mf-accent').trim();
    confetti({
      particleCount: 90,
      spread: 75,
      startVelocity: 38,
      origin: { y: 0.45 },
      colors: [brand, accent, '#ffffff'].filter(Boolean)
    });
  }, [reduceMotion]);

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 16, stiffness: 220 }}
          className="w-28 h-28 rounded-full bg-accent-soft flex items-center justify-center"
        >
          <div className="w-20 h-20 rounded-full bg-accent text-on-accent flex items-center justify-center border-b-4 border-accent-edge">
            <Award className="w-10 h-10" strokeWidth={2.25} />
          </div>
        </motion.div>

        <h1 className="mt-6 text-[28px] sm:text-[32px] font-extrabold tracking-tight text-ink">Xuất sắc hoàn thành!</h1>
        <p className="mt-2 text-[15px] text-ink-soft max-w-sm leading-relaxed">
          Bạn vừa đi hết ba bước của ải này: thẻ từ, đọc hiểu và luyện tập.
        </p>

        <div className="mt-8 w-full max-w-sm grid grid-cols-2 gap-3">
          <ResultTile
            label="Độ chính xác"
            value={`${score}%`}
            icon={<Target className="w-6 h-6" strokeWidth={2.5} />}
            tone="brand"
            delay={0.1}
          />
          <ResultTile
            label="Ngày liên tiếp"
            value={streak !== null ? String(streak) : '—'}
            icon={<Flame className="w-6 h-6 fill-current" strokeWidth={2} />}
            tone="accent"
            delay={0.2}
          />
        </div>
      </div>

      <LessonFooter>
        <Button size="lg" fullWidth onClick={onFinish}>
          <span>Tiếp tục lộ trình</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
        </Button>
      </LessonFooter>
    </div>
  );
};
