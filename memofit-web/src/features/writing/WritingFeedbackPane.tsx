import React, { useState } from 'react';
import {
  BookmarkSimple,
  Check,
  Copy,
  Eye,
  EyeSlash,
  SpeakerHigh,
  ArrowRight
} from '@phosphor-icons/react';
import { type WritingSubmission, type SuggestedVocabularyWord } from '../../services/writingService';
import { vocabularyService, type Vocabulary } from '../../services/vocabularyService';
import { type ApiError } from '../../services/apiClient';
import { useToast } from '../../components/feedback/ToastContainer';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Badge } from '../../components/ui/badge';
import { IconButton } from '../../components/ui/IconButton';
import { LinkButton } from '../../components/ui/LinkButton';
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
      showToast(`Đã lưu "${item.word}" vào sổ tay ôn tập`, 'success');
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
      <div className="rounded-2xl border-2 border-line bg-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-ink">Đang chấm bài viết…</span>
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
            title="Chưa chấm được bài"
            message={evaluationError}
            onRetry={onRetryEvaluate}
          />
          <Button variant="secondary" size="sm" onClick={onSaveDraftFallback} className="self-start">
            Lưu bài viết thành bản nháp
          </Button>
        </div>
      )}

      {aiFeedback && submission ? (
        <div className="rounded-2xl border-2 border-line bg-surface overflow-hidden flex flex-col divide-y divide-line">
          <div className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-ink-muted">Điểm tổng</span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-heading text-3xl font-extrabold text-ink tabular-nums">{submission.score ?? '—'}</span>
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
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {aiFeedback.corrections && aiFeedback.corrections.length > 0 && (
            <div className="p-5 flex flex-col gap-3">
              <h3 className="text-sm font-extrabold text-ink">Các chỗ cần sửa</h3>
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
                <h3 className="text-sm font-extrabold text-ink">Bản viết lại gợi ý</h3>
                <LinkButton className="text-xs" onClick={() => handleCopyRewrite(submission.model_rewrite!)}>
                  {copiedRewrite ? <Check /> : <Copy />}
                  <span>{copiedRewrite ? 'Đã sao chép' : 'Sao chép'}</span>
                </LinkButton>
              </div>
              <p className="rounded-xl bg-sunken border border-line p-3.5 text-sm leading-relaxed text-ink">
                {submission.model_rewrite}
              </p>
            </div>
          )}

          {aiFeedback.suggestedWords && aiFeedback.suggestedWords.length > 0 && (
            <div className="p-5 flex flex-col gap-3">
              <h3 className="text-sm font-extrabold text-ink">Từ vựng nên lưu để ôn tập</h3>
              <div className="flex flex-col gap-2">
                {aiFeedback.suggestedWords.map((item, idx) => {
                  const wordKey = item.word.toLowerCase();
                  const isSaved = savedWordKeys.has(wordKey);
                  return (
                    <div key={idx} className="rounded-xl border border-line p-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-semibold text-ink">{item.word}</span>
                          {item.pos && <span className="text-xs italic text-ink-muted">({item.pos})</span>}
                          {item.ipa && <span className="text-xs font-mono text-ink-muted">{item.ipa}</span>}
                        </div>
                        <p className="text-xs text-ink-soft mt-1">{item.meaning}</p>
                        {item.exampleSentence && (
                          <p className="text-xs italic text-ink-muted mt-1">{item.exampleSentence}</p>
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
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkSimple className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Đã lưu' : 'Lưu từ'}</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-line bg-surface divide-y divide-line overflow-hidden">
          <div className="p-5 flex flex-col gap-3">
            <h3 className="text-sm font-extrabold text-ink">Dàn ý gợi ý</h3>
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
                Viết theo ba phần: một câu chủ đề nêu ý chính, hai đến ba câu giải thích có dùng từ khóa mục tiêu, và
                một câu kết.
              </p>
            )}
          </div>

          {vocabularies.length > 0 && (
            <div className="p-5 flex flex-col gap-3">
              <h3 className="text-sm font-extrabold text-ink">Từ vựng của chủ đề</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {vocabularies.slice(0, 8).map((v) => (
                  <div key={v.id} className="rounded-lg bg-sunken/70 border border-line px-3 py-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-ink">{v.word}</span>
                        {v.pos && <span className="text-xs text-ink-muted">{v.pos}</span>}
                        {v.ipa && <span className="text-xs font-mono text-ink-muted">{v.ipa}</span>}
                      </div>
                      <p className="text-xs text-ink-soft mt-0.5">{v.meaning}</p>
                    </div>
                    <IconButton size="xs" label={`Phát âm ${v.word}`} onClick={() => handleSpeak(v.word)}>
                      <SpeakerHigh />
                    </IconButton>
                  </div>
                ))}
              </div>
            </div>
          )}

          {modelAnswer && (
            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-ink">Bài viết mẫu</h3>
                <LinkButton
                  tone="muted"
                  className="text-xs"
                  aria-expanded={showSampleModel}
                  onClick={() => setShowSampleModel((prev) => !prev)}
                >
                  {showSampleModel ? <EyeSlash /> : <Eye />}
                  <span>{showSampleModel ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}</span>
                </LinkButton>
              </div>
              {showSampleModel && (
                <p className="rounded-xl bg-sunken border border-line p-3.5 text-sm leading-relaxed text-ink">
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
