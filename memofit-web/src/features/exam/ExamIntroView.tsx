import React from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Headphones,
  Question
} from '@phosphor-icons/react';
import { type ExamDetail } from '../../services/examService';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { formatPartLabel } from '../../lib/toeicLabels';
import rules from '../../content/examRules.json';
import { type ExamDraftState } from './examHelpers';

interface ExamIntroViewProps {
  exam: ExamDetail;
  savedDraft?: ExamDraftState | null;
  onStartFresh: () => void;
  onResumeDraft?: () => void;
  onBack: () => void;
}

export const ExamIntroView: React.FC<ExamIntroViewProps> = ({
  exam,
  savedDraft,
  onStartFresh,
  onResumeDraft,
  onBack
}) => {
  const questionCount = exam.exam_questions?.length || exam.total_questions;
  const hasListeningAudio = Boolean(
    exam.exam_questions?.some((eq) => Boolean(eq.questions.audio_url || eq.questions.passage?.audio_url))
  );
  const draftAnsweredCount = savedDraft ? Object.keys(savedDraft.answers || {}).length : 0;
  const partBadge =
    exam.exam_type === 'FULL_MOCK'
      ? 'Thi thử tổng hợp'
      : formatPartLabel(exam.toeic_part) || 'Bài thi';

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      <Button variant="ghost" size="sm" className="self-start -ml-2" onClick={onBack}>
        <ArrowLeft data-icon="inline-start" />
        <span>Danh sách bài kiểm tra</span>
      </Button>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-brand-ink">{partBadge}</span>
          {exam.access_tier === 'PRO' && (
            <Badge variant="pro" size="sm">PRO</Badge>
          )}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink leading-tight text-balance">
          {exam.title}
        </h1>
        {exam.description && <p className="text-sm text-ink-soft leading-relaxed">{exam.description}</p>}
      </div>

      <div className="grid grid-cols-2 rounded-2xl border-2 border-line bg-surface divide-x-2 divide-line overflow-hidden">
        <div className="p-4 flex items-center gap-3">
          <Clock className="w-5 h-5 text-brand shrink-0" />
          <div className="min-w-0">
            <span className="block font-heading text-lg font-extrabold text-ink leading-tight tabular-nums">
              {exam.time_limit_minutes} phút
            </span>
            <span className="block text-xs text-ink-muted">Thời gian làm bài</span>
          </div>
        </div>
        <div className="p-4 flex items-center gap-3">
          <Question className="w-5 h-5 text-brand shrink-0" />
          <div className="min-w-0">
            <span className="block font-heading text-lg font-extrabold text-ink leading-tight tabular-nums">
              {questionCount} câu
            </span>
            <span className="block text-xs text-ink-muted">Tổng số câu hỏi</span>
          </div>
        </div>
      </div>

      {hasListeningAudio && (
        <div className="rounded-2xl bg-brand-soft/60 p-4 flex items-start gap-3">
          <Headphones className="size-5 text-brand-ink shrink-0 mt-0.5" />
          <div className="text-sm text-ink leading-relaxed">
            <span className="font-bold text-brand-ink">Đề thi có phần nghe TOEIC. </span>
            Hãy kiểm tra loa hoặc tai nghe trước khi bắt đầu tính giờ.
          </div>
        </div>
      )}

      {savedDraft && onResumeDraft && (
        <div
          data-testid="exam-draft-banner"
          className="rounded-2xl border-2 border-brand-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="font-heading text-sm font-extrabold text-ink m-0">
              Bạn có bài làm đang dở ({draftAnsweredCount}/{questionCount} câu đã chọn)
            </p>
            <p className="mt-1 text-xs text-ink-soft m-0">
              Chọn tiếp tục để khôi phục đáp án và thời gian còn lại.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="brand" size="sm" onClick={onResumeDraft}>
              <span>Tiếp tục bài dở</span>
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      )}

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

      <div className="flex flex-col sm:flex-row gap-3">
        <Button size="lg" fullWidth onClick={onStartFresh}>
          {savedDraft && <ArrowCounterClockwise data-icon="inline-start" />}
          <span>{savedDraft ? 'Làm mới từ đầu' : 'Bắt đầu tính giờ làm bài'}</span>
          {!savedDraft && <ArrowRight data-icon="inline-end" />}
        </Button>
      </div>
    </div>
  );
};
