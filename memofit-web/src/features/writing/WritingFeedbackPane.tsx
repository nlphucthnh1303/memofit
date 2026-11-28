import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Eye,
  EyeOff,
  ListChecks,
  Volume2,
  ArrowRight
} from 'lucide-react';
import { type WritingSubmission, type SuggestedVocabularyWord } from '../../services/writingService';
import { vocabularyService, type Vocabulary } from '../../services/vocabularyService';
import { type ApiError } from '../../services/apiClient';
import { useToast } from '../../components/feedback/ToastContainer';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/feedback/Skeleton';

interface WritingFeedbackPaneProps {
  submission: WritingSubmission | null;
  outlineHints: string[];
  modelAnswer?: string | null;
  vocabularies: Vocabulary[];
  isEvaluating: boolean;
  evaluationError: string | null;
  onRetryEvaluate: () => void;
  onSaveDraftFallback: () => void;
}

const correctionTypeLabels: Record<string, { label: string; variant: 'danger' | 'brand' | 'accent' }> = {
  grammar: { label: 'Ngữ pháp', variant: 'danger' },
  vocabulary: { label: 'Từ vựng', variant: 'brand' },
  style: { label: 'Diễn đạt', variant: 'accent' }
};

export const WritingFeedbackPane: React.FC<WritingFeedbackPaneProps> = ({
  submission,
  outlineHints,
  modelAnswer,
  vocabularies,
  isEvaluating,
  evaluationError,
  onRetryEvaluate,
  onSaveDraftFallback
}) => {
  const { showToast } = useToast();
  const [showSampleModel, setShowSampleModel] = useState(false);
  const [savedWordKeys, setSavedWordKeys] = useState<Set<string>>(new Set());
  const [savingWord, setSavingWord] = useState<string | null>(null);
  const [copiedRewrite, setCopiedRewrite] = useState(false);

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSaveSuggestedWord = async (item: SuggestedVocabularyWord) => {
    const key = item.word.toLowerCase();
    if (savedWordKeys.has(key)) return;
    setSavingWord(key);
    try {
      await vocabularyService.personalSaveVocabulary({
        word: item.word,
        meaning: item.meaning,
        pos: item.pos,
        ipa: item.ipa,
        exampleSentence: item.exampleSentence,
        personalNote: 'Lưu từ phản hồi AI viết đoạn văn'
      });
      setSavedWordKeys((prev) => new Set(prev).add(key));
      showToast(`Đã lưu "${item.word}" vào sổ tay và hàng đợi SM-2`, 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể lưu từ vựng', 'error');
    } finally {
      setSavingWord(null);
    }
  };

  const handleCopyRewrite = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRewrite(true);
      setTimeout(() => setCopiedRewrite(false), 1800);
    } catch {}
  };

  if (isEvaluating) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ink">Đang phân tích đoạn văn...</span>
          <Badge variant="brand" size="sm">Gemini AI</Badge>
        </div>
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const aiFeedback = submission?.status === 'EVALUATED' ? submission.ai_feedback : null;

  return (
    <div className="flex flex-col gap-4">
      {evaluationError && (
        <div className="flex flex-col gap-2">
          <ErrorAlert
            title="Chấm bài AI tạm thời gián đoạn"
            message={evaluationError}
            onRetry={onRetryEvaluate}
          />
          <Button variant="secondary" size="sm" onClick={onSaveDraftFallback} className="self-start">
            Lưu bản nháp bài viết vào hệ thống
          </Button>
        </div>
      )}

      {aiFeedback && submission ? (
        <div className="rounded-2xl border border-line bg-surface overflow-hidden flex flex-col divide-y divide-line">
          <div className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-ink-muted">Điểm đánh giá tổng thể</span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-3xl font-semibold text-ink tabular-nums">{submission.score ?? 0}</span>
                  <span className="text-sm text-ink-muted">/ 100</span>
                </div>
              </div>
              <Badge variant="success" size="md">
                {submission.used_keywords?.length || 0}/{submission.target_keywords?.length || 0} từ khóa
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-3 border border-line rounded-xl divide-x divide-line bg-sunken/50">
              <div className="p-3 text-center">
                <span className="block text-xs text-ink-muted">Ngữ pháp</span>
                <span className="block mt-0.5 text-lg font-semibold text-ink tabular-nums">
                  {submission.grammar_score ?? '—'}
                </span>
              </div>
              <div className="p-3 text-center">
                <span className="block text-xs text-ink-muted">Từ vựng</span>
                <span className="block mt-0.5 text-lg font-semibold text-brand-ink tabular-nums">
                  {submission.vocabulary_score ?? '—'}
                </span>
              </div>
              <div className="p-3 text-center">
                <span className="block text-xs text-ink-muted">Mạch lạc</span>
                <span className="block mt-0.5 text-lg font-semibold text-ink tabular-nums">
                  {submission.coherence_score ?? '—'}
                </span>
              </div>
            </div>

            {aiFeedback.summary && (
              <p className="mt-4 text-sm text-ink-soft leading-relaxed">{aiFeedback.summary}</p>
            )}

            {aiFeedback.strengths && aiFeedback.strengths.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {aiFeedback.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-success-ink">
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {aiFeedback.corrections && aiFeedback.corrections.length > 0 && (
            <div className="p-5 flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-ink">Chi tiết sửa lỗi & Nâng cấp câu</h3>
              <div className="flex flex-col gap-2.5">
                {aiFeedback.corrections.map((item, idx) => {
                  const badgeInfo = correctionTypeLabels[item.type] || correctionTypeLabels.grammar;
                  return (
                    <div key={idx} className="rounded-xl border border-line bg-sunken/40 p-3.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={badgeInfo.variant} size="sm">
                          {badgeInfo.label}
                        </Badge>
                      </div>
                      <div className="text-sm leading-relaxed flex flex-col gap-1">
                        <span className="line-through text-danger-ink/90 bg-danger-soft/50 px-2 py-1 rounded">
                          {item.original}
                        </span>
                        <span className="inline-flex items-start gap-1.5 text-success-ink bg-success-soft/60 px-2 py-1 rounded font-medium">
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-1" />
                          <span>{item.corrected}</span>
                        </span>
                      </div>
                      {item.reason && <p className="text-xs text-ink-soft leading-relaxed">{item.reason}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {submission.model_rewrite && (
            <div className="p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">Bản viết lại gợi ý</h3>
                <button
                  type="button"
                  onClick={() => handleCopyRewrite(submission.model_rewrite!)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-ink hover:underline"
                >
                  {copiedRewrite ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRewrite ? 'Đã sao chép' : 'Sao chép'}</span>
                </button>
              </div>
              <p className="rounded-xl bg-sunken border border-line p-3.5 font-serif text-base leading-relaxed text-ink">
                {submission.model_rewrite}
              </p>
            </div>
          )}

          {aiFeedback.suggestedWords && aiFeedback.suggestedWords.length > 0 && (
            <div className="p-5 flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-ink">Từ vựng gợi ý nên lưu vào SM-2</h3>
              <div className="flex flex-col gap-2">
                {aiFeedback.suggestedWords.map((item, idx) => {
                  const wordKey = item.word.toLowerCase();
                  const isSaved = savedWordKeys.has(wordKey);
                  return (
                    <div key={idx} className="rounded-xl border border-line p-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-semibold text-ink">{item.word}</span>
                          {item.pos && <Badge variant="outline" size="sm">{item.pos}</Badge>}
                          {item.ipa && <span className="text-xs font-mono text-ink-muted">{item.ipa}</span>}
                        </div>
                        <p className="text-xs text-ink-soft mt-1">{item.meaning}</p>
                        {item.exampleSentence && (
                          <p className="text-xs font-serif italic text-ink-muted mt-1">"{item.exampleSentence}"</p>
                        )}
                      </div>
                      <Button
                        variant={isSaved ? 'soft' : 'secondary'}
                        size="sm"
                        disabled={isSaved}
                        isLoading={savingWord === wordKey}
                        onClick={() => handleSaveSuggestedWord(item)}
                        className="shrink-0"
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Đã lưu' : 'Lưu SM-2'}</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface divide-y divide-line overflow-hidden">
          <div className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-brand" strokeWidth={2} />
              <h3 className="text-sm font-semibold text-ink">Dàn ý gợi ý trước khi viết</h3>
            </div>
            {outlineHints.length > 0 ? (
              <ol className="space-y-2 text-sm text-ink-soft">
                {outlineHints.map((hint, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="w-5 h-5 rounded bg-brand-soft text-brand-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-soft leading-relaxed">
                Triển khai đoạn văn theo 3 phần: câu chủ đề nêu ý chính, 2–3 câu giải thích có lồng ghép từ khóa mục tiêu,
                và 1 câu kết tóm gọn thông điệp.
              </p>
            )}
          </div>

          {vocabularies.length > 0 && (
            <div className="p-5 flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-ink">Từ điển nhanh trong chủ đề</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {vocabularies.slice(0, 8).map((v) => (
                  <div key={v.id} className="rounded-lg bg-sunken/70 border border-line px-3 py-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-ink">{v.word}</span>
                        {v.pos && <span className="text-[11px] text-ink-muted">{v.pos}</span>}
                        {v.ipa && <span className="text-[11px] font-mono text-ink-muted">{v.ipa}</span>}
                      </div>
                      <p className="text-xs text-ink-soft mt-0.5">{v.meaning}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSpeak(v.word)}
                      aria-label={`Phát âm ${v.word}`}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-ink-muted hover:text-brand hover:bg-brand-soft shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {modelAnswer && (
            <div className="p-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setShowSampleModel((prev) => !prev)}
                className="flex items-center justify-between text-sm font-semibold text-ink hover:text-brand-ink transition-colors"
              >
                <span>Bài viết mẫu tham khảo</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  {showSampleModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showSampleModel ? 'Ẩn bài mẫu' : 'Xem gợi ý'}
                </span>
              </button>
              {showSampleModel && (
                <p className="rounded-xl bg-sunken border border-line p-3.5 font-serif text-base leading-relaxed text-ink">
                  {modelAnswer}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
