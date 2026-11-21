import React from 'react';
import { Sparkles, Lightbulb, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Spinner } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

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
}) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[55] flex items-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-scrim"
          onClick={onContinue}
        />
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Phản hồi đáp án"
          data-testid="answer-feedback"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          className="relative w-full max-h-[88dvh] overflow-y-auto bg-danger-soft border-t-2 border-danger-line"
        >
          <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-danger text-white dark:text-ground flex items-center justify-center shrink-0">
                <X className="w-6 h-6" strokeWidth={3} />
              </span>
              <h2 className="text-2xl font-extrabold text-danger-ink">Chưa chính xác</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-bold text-danger-ink">Đáp án đúng</p>
                <p className="mt-0.5 text-[17px] font-bold text-ink break-words">{correctAnswer}</p>
              </div>
              <div>
                <p className="text-sm font-bold text-danger-ink/80">Bạn đã chọn</p>
                <p className="mt-0.5 text-[17px] font-semibold text-ink-soft break-words">{userAnswer || '(Để trống)'}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-surface border-2 border-line p-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Sparkles className="w-5 h-5 text-brand" strokeWidth={2.25} />
                <span className="text-[15px] font-bold text-ink">Gia sư AI phân tích</span>
                {feedback?.error_pattern && (
                  <Badge variant="brand" size="sm" className="ml-auto">
                    {feedback.error_pattern}
                  </Badge>
                )}
              </div>
              {isLoading ? (
                <div className="flex items-center gap-2.5 py-1 text-[15px] text-ink-muted">
                  <Spinner className="w-4 h-4 text-brand" />
                  <span>Gia sư AI đang viết giải thích chi tiết...</span>
                </div>
              ) : (
                <p className="text-[15px] text-ink leading-relaxed">{feedback?.explanation || ''}</p>
              )}
              {feedback?.suggestion && (
                <div className="flex items-start gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-sm text-accent-ink">
                  <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span className="font-medium">{feedback.suggestion}</span>
                </div>
              )}
            </div>

            <Button variant="danger" size="lg" fullWidth onClick={onContinue}>
              <span>Đã hiểu, tiếp tục bài học</span>
              <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
            </Button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);
