import React from 'react';
import { ArrowRight } from 'lucide-react';
import { type ExamResultData } from '../../services/examService';
import { Button } from '../../components/ui/Button';
import { findCefrLevel } from '../../constants/cefrLevels';

interface ExamResultViewProps {
  result: ExamResultData;
  onExploreRoadmap: (band: string) => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({ result, onExploreRoadmap }) => {
  const level = findCefrLevel(result.cefr_level);

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center text-center gap-6">
      <div className="w-36 h-36 rounded-full bg-brand-soft flex items-center justify-center">
        <div className="w-28 h-28 rounded-full bg-brand text-on-brand border-b-[6px] border-brand-edge flex flex-col items-center justify-center">
          <span className="text-sm font-semibold opacity-85">CEFR</span>
          <span className="text-[40px] leading-none font-extrabold">{result.cefr_level}</span>
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-brand">Kết quả kiểm tra</p>
        <h1 className="mt-1 text-[28px] sm:text-[32px] font-extrabold tracking-tight text-ink leading-tight">
          Trình độ của bạn: {result.cefr_level}
        </h1>
        {level && <p className="mt-1.5 text-[17px] font-semibold text-ink-soft">{level.descriptor}</p>}
      </div>

      <div className="w-full grid grid-cols-2 gap-3 text-left">
        <div data-testid="exam-accuracy" className="rounded-2xl border-2 border-line p-4 sm:p-5">
          <span className="block text-sm font-bold text-ink-soft">Độ chính xác</span>
          <span data-testid="exam-accuracy-value" className="block mt-1 text-[32px] leading-none font-extrabold text-ink">
            {result.score_percent}%
          </span>
          <span className="block mt-2 text-sm text-ink-muted">
            {result.correct_count}/{result.total_questions} câu trả lời đúng
          </span>
        </div>
        <div className="rounded-2xl border-2 border-line p-4 sm:p-5">
          <span className="block text-sm font-bold text-ink-soft">Trình độ khuyến nghị</span>
          <span className="block mt-1 text-[32px] leading-none font-extrabold text-ink">{result.cefr_level}</span>
          <span className="block mt-2 text-sm text-ink-muted">Khung tham chiếu CEFR</span>
        </div>
      </div>

      <p className="w-full rounded-2xl bg-sunken px-5 py-4 text-left text-[15px] text-ink-soft leading-relaxed">
        Bắt đầu với các ải học ở cấp độ {result.cefr_level} để củng cố vốn từ trước khi lên cấp độ tiếp theo.
      </p>

      <Button size="lg" fullWidth onClick={() => onExploreRoadmap(result.cefr_level)}>
        <span>Khám phá lộ trình Band {result.cefr_level}</span>
        <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
      </Button>
    </div>
  );
};
