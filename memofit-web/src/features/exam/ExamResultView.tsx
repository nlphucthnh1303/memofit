import React from 'react';
import { ArrowRight } from 'lucide-react';
import { type ExamResultData } from '../../services/examService';
import { Button } from '../../components/ui/button';
import { findCefrLevel } from '../../constants/cefrLevels';

interface ExamResultViewProps {
  result: ExamResultData;
  onExploreRoadmap: (band: string) => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({ result, onExploreRoadmap }) => {
  const level = findCefrLevel(result.cefr_level);

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center text-center gap-6 py-4">
      <div className="w-24 h-24 rounded-2xl bg-brand-soft border border-brand-line text-brand-ink flex flex-col items-center justify-center">
        <span className="text-xs font-medium opacity-80">CEFR</span>
        <span className="text-3xl leading-none font-semibold mt-1">{result.cefr_level}</span>
      </div>

      <div>
        <p className="text-xs font-semibold text-brand-ink">Kết quả kiểm tra</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink leading-tight">
          Trình độ của bạn: {result.cefr_level}
        </h1>
        {level && <p className="mt-1 text-sm font-medium text-ink-soft">{level.descriptor}</p>}
      </div>

      <div className="w-full grid grid-cols-2 rounded-xl border border-line bg-sunken/40 divide-x divide-line text-left overflow-hidden">
        <div data-testid="exam-accuracy" className="p-4 sm:p-5">
          <span className="block text-xs font-medium text-ink-muted">Độ chính xác</span>
          <span data-testid="exam-accuracy-value" className="block mt-1 text-2xl leading-none font-semibold text-ink tabular-nums">
            {result.score_percent}%
          </span>
          <span className="block mt-2 text-xs text-ink-soft tabular-nums">
            {result.correct_count}/{result.total_questions} câu trả lời đúng
          </span>
        </div>
        <div className="p-4 sm:p-5">
          <span className="block text-xs font-medium text-ink-muted">Trình độ khuyến nghị</span>
          <span className="block mt-1 text-2xl leading-none font-semibold text-ink">{result.cefr_level}</span>
          <span className="block mt-2 text-xs text-ink-soft">Khung tham chiếu CEFR</span>
        </div>
      </div>

      <p className="w-full rounded-xl border border-line bg-sunken/50 px-4 py-3.5 text-left text-sm text-ink-soft leading-relaxed">
        Bắt đầu với các chủ đề từ vựng và bài viết ở cấp độ {result.cefr_level} để củng cố nền tảng trước khi nâng band.
      </p>

      <Button size="lg" fullWidth onClick={() => onExploreRoadmap(result.cefr_level)}>
        <span>Khám phá lộ trình Band {result.cefr_level}</span>
        <ArrowRight className="w-4 h-4" strokeWidth={2} />
      </Button>
    </div>
  );
};
