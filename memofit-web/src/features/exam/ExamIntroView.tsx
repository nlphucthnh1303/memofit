import React from 'react';
import { Clock, Question, Check, ArrowRight, ArrowLeft } from '@phosphor-icons/react';
import { type ExamDetail } from '../../services/examService';
import { Button } from '../../components/ui/button';
import rules from '../../content/examRules.json';

interface ExamIntroViewProps {
  exam: ExamDetail;
  onStart: () => void;
  onBack: () => void;
}

export const ExamIntroView: React.FC<ExamIntroViewProps> = ({ exam, onStart, onBack }) => (
  <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
    <Button variant="ghost" size="sm" className="self-start -ml-2" onClick={onBack}>
      <ArrowLeft data-icon="inline-start" />
      <span>Danh sách bài kiểm tra</span>
    </Button>

    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink leading-tight text-balance">{exam.title}</h1>
      {exam.description && <p className="mt-2 text-sm text-ink-soft leading-relaxed">{exam.description}</p>}
    </div>

    <div className="grid grid-cols-2 rounded-2xl border-2 border-line bg-surface divide-x-2 divide-line overflow-hidden">
      <div className="p-4 flex items-center gap-3">
        <Clock className="w-5 h-5 text-brand shrink-0" />
        <div className="min-w-0">
          <span className="block font-heading text-lg font-extrabold text-ink leading-tight tabular-nums">{exam.time_limit_minutes} phút</span>
          <span className="block text-xs text-ink-muted">Thời gian làm bài</span>
        </div>
      </div>
      <div className="p-4 flex items-center gap-3">
        <Question className="w-5 h-5 text-brand shrink-0" />
        <div className="min-w-0">
          <span className="block font-heading text-lg font-extrabold text-ink leading-tight tabular-nums">
            {exam.exam_questions?.length || exam.total_questions} câu
          </span>
          <span className="block text-xs text-ink-muted">Tổng số câu hỏi</span>
        </div>
      </div>
    </div>

    <section aria-labelledby="exam-rules" className="rounded-2xl border-2 border-line bg-surface p-5">
      <h2 id="exam-rules" className="text-sm font-extrabold text-ink">Trước khi bắt đầu</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {rules.map((rule) => (
          <li key={rule} className="flex items-start gap-2.5 text-sm text-ink-soft leading-relaxed">
            <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
            <span>{rule}</span>
          </li>
        ))}
      </ul>
    </section>

    <Button size="lg" fullWidth onClick={onStart}>
      <span>Bắt đầu tính giờ làm bài</span>
      <ArrowRight data-icon="inline-end" />
    </Button>
  </div>
);
