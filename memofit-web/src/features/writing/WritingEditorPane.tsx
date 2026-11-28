import React, { useState } from 'react';
import { Check, Plus, Volume2, X, Save, Sparkles, Clock } from 'lucide-react';
import { type Vocabulary } from '../../services/vocabularyService';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface WritingEditorPaneProps {
  title: string;
  onTitleChange: (nextTitle: string) => void;
  level: string;
  toeicPart?: string | null;
  imageUrl?: string | null;
  promptText: string;
  minWords: number;
  maxWords: number;
  content: string;
  onContentChange: (nextContent: string) => void;
  targetKeywords: string[];
  onAddKeyword: (keyword: string) => void;
  onRemoveKeyword: (keyword: string) => void;
  vocabularies: Vocabulary[];
  isCustomPrompt: boolean;
  elapsedSeconds: number;
  isSavingDraft: boolean;
  isEvaluating: boolean;
  onSaveDraft: () => void;
  onEvaluate: () => void;
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const isKeywordMatched = (text: string, keyword: string): boolean => {
  const cleaned = keyword.trim().toLowerCase();
  if (!cleaned || !text.trim()) return false;
  const escaped = escapeRegex(cleaned);
  const pattern = cleaned.includes(' ')
    ? new RegExp(`\\b${escaped}\\b`, 'i')
    : new RegExp(`\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b`, 'i');
  return pattern.test(text);
};

const formatDuration = (totalSeconds: number) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const WritingEditorPane: React.FC<WritingEditorPaneProps> = ({
  title,
  onTitleChange,
  level,
  toeicPart,
  imageUrl,
  promptText,
  minWords,
  maxWords,
  content,
  onContentChange,
  targetKeywords,
  onAddKeyword,
  onRemoveKeyword,
  vocabularies,
  isCustomPrompt,
  elapsedSeconds,
  isSavingDraft,
  isEvaluating,
  onSaveDraft,
  onEvaluate
}) => {
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [newKeywordInput, setNewKeywordInput] = useState('');

  const words = content.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentenceCount = content
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  const matchedKeywords = targetKeywords.filter((kw) => isKeywordMatched(content, kw));
  const selectedVocabInfo = selectedKeyword
    ? vocabularies.find((v) => v.word.toLowerCase() === selectedKeyword.toLowerCase()) || null
    : null;

  const handleSpeak = (word: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAddKeywordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newKeywordInput.trim();
    if (!cleaned) return;
    onAddKeyword(cleaned);
    setNewKeywordInput('');
  };

  const wordGoalState =
    wordCount === 0
      ? 'Chưa bắt đầu viết'
      : wordCount < minWords
      ? `Cần thêm ${minWords - wordCount} từ`
      : wordCount <= maxWords
      ? 'Đạt độ dài khuyến nghị'
      : `Vượt ${wordCount - maxWords} từ`;

  return (
    <div className="rounded-2xl border border-line bg-surface flex flex-col overflow-hidden">
      <div className="px-5 py-4 bg-sunken/60 border-b border-line flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            {toeicPart && (
              <Badge variant="default" size="sm">
                {toeicPart.replace('WRITING_', '')}
              </Badge>
            )}
            <Badge variant="brand" size="sm">
              CEFR {level}
            </Badge>
            <span className="text-xs text-ink-muted tabular-nums">
              Mục tiêu {minWords}–{maxWords} từ
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted tabular-nums">
            <Clock className="w-3.5 h-3.5" strokeWidth={2} />
            {formatDuration(elapsedSeconds)}
          </span>
        </div>

        {isCustomPrompt ? (
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Nhập tiêu đề bài viết của bạn..."
            aria-label="Tiêu đề bài viết"
            className="w-full h-9 px-3 rounded-lg border border-line-strong bg-surface text-base font-semibold text-ink focus:outline-none focus:border-brand"
          />
        ) : (
          <h2 className="text-lg font-semibold text-ink leading-snug">{title}</h2>
        )}

        <p className="text-sm text-ink-soft leading-relaxed">{promptText}</p>
        {imageUrl && (
          <div className="mt-2 rounded-xl border-2 border-line bg-surface overflow-hidden max-w-sm">
            <img src={imageUrl} alt={title} className="w-full h-auto block" />
          </div>
        )}
      </div>

      <div className="px-5 py-3.5 border-b border-line bg-surface flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-ink-soft">
            Từ khóa mục tiêu ({matchedKeywords.length}/{targetKeywords.length} đã dùng trong bài)
          </span>
          {isCustomPrompt && (
            <form onSubmit={handleAddKeywordSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                value={newKeywordInput}
                onChange={(e) => setNewKeywordInput(e.target.value)}
                placeholder="Thêm từ khóa..."
                aria-label="Thêm từ khóa mục tiêu"
                className="h-7 w-36 px-2.5 rounded-md border border-line-strong bg-sunken text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand"
              />
              <button
                type="submit"
                aria-label="Thêm từ khóa"
                className="h-7 px-2 rounded-md border border-line-strong bg-surface text-xs font-medium text-ink hover:bg-sunken inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm</span>
              </button>
            </form>
          )}
        </div>

        {targetKeywords.length === 0 ? (
          <p className="text-xs text-ink-muted">Chế độ viết tự do: bạn có thể thêm từ khóa mục tiêu hoặc viết trực tiếp bên dưới.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {targetKeywords.map((kw) => {
              const matched = isKeywordMatched(content, kw);
              const isSelected = selectedKeyword === kw;
              return (
                <div
                  key={kw}
                  className={`inline-flex items-center rounded-md border text-xs font-medium transition-colors ${
                    matched
                      ? 'bg-success-soft border-success-line text-success-ink'
                      : isSelected
                      ? 'bg-brand-soft border-brand-line text-brand-ink'
                      : 'bg-sunken border-line text-ink-soft hover:border-line-strong'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedKeyword((prev) => (prev === kw ? null : kw))}
                    className="h-7 px-2.5 inline-flex items-center gap-1.5"
                  >
                    {matched && <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} />}
                    <span>{kw}</span>
                  </button>
                  {isCustomPrompt && (
                    <button
                      type="button"
                      onClick={() => onRemoveKeyword(kw)}
                      aria-label={`Xóa từ khóa ${kw}`}
                      className="h-7 pr-1.5 text-ink-muted hover:text-danger"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {selectedKeyword && selectedVocabInfo && (
          <div className="rounded-lg bg-sunken border border-line px-3.5 py-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-ink">{selectedVocabInfo.word}</span>
                {selectedVocabInfo.pos && (
                  <Badge variant="outline" size="sm">
                    {selectedVocabInfo.pos}
                  </Badge>
                )}
                {selectedVocabInfo.ipa && (
                  <span className="text-xs font-mono text-ink-muted">{selectedVocabInfo.ipa}</span>
                )}
              </div>
              <p className="text-xs font-medium text-ink-soft mt-1">{selectedVocabInfo.meaning}</p>
              {selectedVocabInfo.example_sentence && (
                <p className="text-xs font-serif italic text-ink-muted mt-1">"{selectedVocabInfo.example_sentence}"</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleSpeak(selectedVocabInfo.word)}
              aria-label={`Phát âm ${selectedVocabInfo.word}`}
              className="w-8 h-8 rounded-md flex items-center justify-center text-ink-muted hover:text-brand hover:bg-brand-soft shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <textarea
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          aria-label="Nội dung đoạn văn"
          placeholder="Viết đoạn văn tiếng Anh của bạn tại đây. Các từ khóa mục tiêu đã sử dụng sẽ tự động được đánh dấu ở phía trên..."
          rows={11}
          className="w-full min-h-[260px] resize-y bg-transparent font-serif text-[17px] leading-[1.8] text-ink placeholder:font-sans placeholder:text-sm placeholder:text-ink-muted focus:outline-none"
        />
      </div>

      <div className="px-5 py-3.5 bg-sunken/50 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-ink-muted tabular-nums flex-wrap">
          <span>
            <strong className="font-semibold text-ink">{wordCount}</strong> từ
          </span>
          <span>·</span>
          <span>
            <strong className="font-semibold text-ink">{sentenceCount}</strong> câu
          </span>
          <span>·</span>
          <span className={wordCount >= minWords && wordCount <= maxWords ? 'text-success-ink font-medium' : ''}>
            {wordGoalState}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            disabled={!content.trim() || isEvaluating}
            isLoading={isSavingDraft}
            onClick={onSaveDraft}
          >
            <Save className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Lưu nháp</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!content.trim() || isSavingDraft}
            isLoading={isEvaluating}
            onClick={onEvaluate}
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
            <span>{isEvaluating ? 'Đang chấm bài...' : 'Chấm bài với AI'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
