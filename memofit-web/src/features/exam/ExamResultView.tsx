import React from 'react';
import { ArrowRight } from '@phosphor-icons/react';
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
      <div className="w-24 h-24 rounded-2xl bg-brand-soft border-2 border-brand-line text-brand-ink flex flex-col items-center justify-center">
        <span className="text-xs font-bold">CEFR</span>
        <span className="font-heading text-3xl leading-none font-extrabold mt-1">{result.cefr_level}</span>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink leading-tight">
          Trình độ của bạn: {result.cefr_level}
        </h1>
        {level && <p className="mt-1 text-sm font-medium text-ink-soft">{level.descriptor}</p>}
      </div>

      <div
        data-testid="exam-accuracy"
        className="w-full rounded-2xl border-2 border-line bg-surface p-4 sm:p-5 flex items-center justify-between gap-4 text-left"
      >
        <div>
          <span className="block text-xs font-bold text-ink-muted">Độ chính xác</span>
          <span className="block mt-1 text-sm text-ink-soft tabular-nums">
            {result.correct_count}/{result.total_questions} câu trả lời đúng
          </span>
        </div>
        <span data-testid="exam-accuracy-value" className="font-heading text-3xl leading-none font-extrabold text-ink tabular-nums">
          {result.score_percent}%
        </span>
      </div>

      <p className="w-full text-left text-sm text-ink-soft leading-relaxed">
        Hãy bắt đầu với từ vựng và bài viết ở cấp độ {result.cefr_level} để củng cố nền tảng trước khi lên cấp độ tiếp theo.
      </p>

      <Button size="lg" fullWidth onClick={() => onExploreRoadmap(result.cefr_level)}>
        <span>Bắt đầu học ở trình độ {result.cefr_level}</span>
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
};
