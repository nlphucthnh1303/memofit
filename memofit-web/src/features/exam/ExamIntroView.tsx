import React from 'react';
import { Clock, HelpCircle, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { type ExamDetail } from '../../services/examService';
import { Button } from '../../components/ui/button';

interface ExamIntroViewProps {
  exam: ExamDetail;
  onStart: () => void;
  onBack: () => void;
}

const rules = [
  'Đồng hồ bắt đầu đếm ngược khi bạn nhấn nút bắt đầu.',
  'Bạn có thể chuyển qua lại giữa các câu và đổi đáp án trước khi nộp.',
  'Trình độ CEFR của bạn hiển thị ngay sau khi nộp bài.'
];

export const ExamIntroView: React.FC<ExamIntroViewProps> = ({ exam, onStart, onBack }) => (
  <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
    <button
      type="button"
      onClick={onBack}
      className="self-start inline-flex items-center gap-1.5 h-9 -ml-2 px-2.5 rounded-lg text-sm font-medium text-ink-soft hover:text-ink hover:bg-sunken transition-colors"
    >
      <ArrowLeft className="w-4 h-4" strokeWidth={2} />
      <span>Quay lại danh sách đề thi</span>
    </button>

    <div>
      <p className="text-xs font-semibold text-brand-ink">Kiểm tra xếp lớp</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink leading-tight">{exam.title}</h1>
      {exam.description && <p className="mt-2 text-sm text-ink-soft leading-relaxed">{exam.description}</p>}
    </div>

    <div className="grid grid-cols-2 rounded-xl border border-line bg-sunken/40 divide-x divide-line overflow-hidden">
      <div className="p-4 flex items-center gap-3">
        <Clock className="w-5 h-5 text-brand shrink-0" strokeWidth={2} />
        <div className="min-w-0">
          <span className="block text-lg font-semibold text-ink leading-tight tabular-nums">{exam.time_limit_minutes} phút</span>
          <span className="block text-xs text-ink-muted">Thời gian làm bài</span>
        </div>
      </div>
      <div className="p-4 flex items-center gap-3">
        <HelpCircle className="w-5 h-5 text-brand shrink-0" strokeWidth={2} />
        <div className="min-w-0">
          <span className="block text-lg font-semibold text-ink leading-tight tabular-nums">
            {exam.exam_questions?.length || exam.total_questions} câu
          </span>
          <span className="block text-xs text-ink-muted">Tổng số câu hỏi</span>
        </div>
      </div>
    </div>

    <section aria-labelledby="exam-rules" className="rounded-xl border border-line bg-sunken/50 p-5">
      <h2 id="exam-rules" className="text-sm font-semibold text-ink">Trước khi bắt đầu</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {rules.map((rule) => (
          <li key={rule} className="flex items-start gap-2.5 text-sm text-ink-soft leading-relaxed">
            <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" strokeWidth={2.25} />
            <span>{rule}</span>
          </li>
        ))}
      </ul>
    </section>

    <Button size="lg" fullWidth onClick={onStart}>
      <span>Bắt đầu tính giờ làm bài</span>
      <ArrowRight className="w-4 h-4" strokeWidth={2} />
    </Button>
  </div>
);
