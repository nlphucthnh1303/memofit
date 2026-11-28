import React from 'react';
import { Sparkles, Lightbulb, X, ArrowRight, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Spinner } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

export interface AiTutorFeedback {
  explanation: string;
  error_pattern?: string;
  suggestion?: string;
  evidence_clue?: string;
  revealAnswer?: boolean;
}

interface AiTutorDrawerProps {
  isOpen: boolean;
  userAnswer: string;
  correctAnswer: string;
  feedback: AiTutorFeedback | null;
  isLoading: boolean;
  onRequestFullExplain?: () => void;
  onContinue: () => void;
}

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  isOpen,
  userAnswer,
  correctAnswer,
  feedback,
  isLoading,
  onRequestFullExplain,
  onContinue
}) => {
  const showAnswer = feedback?.revealAnswer !== false;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[55] flex items-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-scrim"
            onClick={onContinue}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Phản hồi đáp án từ Gia sư AI"
            data-testid="answer-feedback"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-h-[88dvh] overflow-y-auto bg-surface border-t-2 border-line shadow-float"
          >
            <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="size-9 rounded-xl bg-danger-soft text-danger-ink flex items-center justify-center shrink-0">
                    <X className="size-5" strokeWidth={2.5} />
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-extrabold text-danger-ink">
                      {showAnswer ? 'Phân tích chi tiết' : 'Gợi ý Socratic — Tự kiểm tra lại'}
                    </h2>
                    <p className="text-xs text-ink-muted">Gia sư AI khóa ngữ cảnh bài học</p>
                  </div>
                </div>
                {feedback?.error_pattern && (
                  <Badge variant="brand" size="sm">
                    {feedback.error_pattern}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border-2 border-line bg-sunken p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Bạn đã chọn</p>
                  <p className="mt-1 text-base font-bold text-ink break-words">{userAnswer || '(Để trống)'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Đáp án đúng</p>
                  <p className="mt-1 text-base font-extrabold text-success-ink break-words">
                    {showAnswer ? correctAnswer : 'Đang ẩn — hãy xem gợi ý bên dưới để tự suy ra'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface border-2 border-line p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-brand" strokeWidth={2.2} />
                  <span className="font-heading text-sm font-extrabold text-ink">
                    {showAnswer ? 'Giải thích từ Gia sư AI' : 'Manh mối Socratic'}
                  </span>
                </div>

                {isLoading ? (
                  <div className="flex items-center gap-2 py-2 text-sm text-ink-muted">
                    <Spinner className="size-4 text-brand" />
                    <span>Gia sư AI đang phân tích ngữ cảnh câu hỏi...</span>
                  </div>
                ) : (
                  <p className="text-sm text-ink-soft leading-relaxed">{feedback?.explanation || ''}</p>
                )}

                {feedback?.evidence_clue && (
                  <div className="rounded-xl border border-brand-line bg-brand-soft px-3.5 py-2.5 text-xs text-brand-ink">
                    <span className="font-bold">Dẫn chứng: </span>
                    <span>{feedback.evidence_clue}</span>
                  </div>
                )}

                {feedback?.suggestion && (
                  <div className="flex items-start gap-2 rounded-xl bg-accent-soft px-3.5 py-2.5 text-xs text-accent-ink">
                    <Lightbulb className="size-4 shrink-0 mt-0.5" strokeWidth={2.2} />
                    <span className="font-semibold">{feedback.suggestion}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {!showAnswer && onRequestFullExplain && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="sm:flex-1"
                    disabled={isLoading}
                    onClick={onRequestFullExplain}
                  >
                    <Eye data-icon="inline-start" />
                    <span>Xem đáp án & giải thích đầy đủ</span>
                  </Button>
                )}
                <Button variant="danger" size="lg" className="sm:flex-1" onClick={onContinue}>
                  <span>Tiếp tục luyện tập</span>
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
