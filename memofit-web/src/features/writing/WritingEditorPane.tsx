import React, { useState } from 'react';
import { Check, Plus, SpeakerHigh, X, FloppyDisk, Clock } from '@phosphor-icons/react';
import { type Vocabulary } from '../../services/vocabularyService';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { IconButton } from '../../components/ui/IconButton';
import { Badge } from '../../components/ui/badge';
import { formatPartLabel } from '../../lib/toeicLabels';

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
    <div className="rounded-2xl border-2 border-line bg-surface flex flex-col overflow-hidden">
      <div className="px-5 py-4 bg-sunken/60 border-b border-line flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            {toeicPart && (
              <Badge variant="default" size="sm">
                {formatPartLabel(toeicPart)}
              </Badge>
            )}
            {level && (
              <Badge variant="brand" size="sm">
                CEFR {level}
              </Badge>
            )}
            <span className="text-xs text-ink-muted tabular-nums">
              Mục tiêu {minWords}–{maxWords} từ
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            {formatDuration(elapsedSeconds)}
          </span>
        </div>

        {isCustomPrompt ? (
          <Input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Tiêu đề bài viết"
            aria-label="Tiêu đề bài viết"
            className="text-base font-bold"
          />
        ) : (
          <h2 className="text-lg font-extrabold text-ink leading-snug">{title}</h2>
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
              <Input
                value={newKeywordInput}
                onChange={(e) => setNewKeywordInput(e.target.value)}
                placeholder="Thêm từ khóa"
                aria-label="Thêm từ khóa mục tiêu"
                className="h-8 w-36 rounded-lg px-2.5 text-xs"
              />
              <Button type="submit" variant="outline" size="xs" aria-label="Thêm từ khóa">
                <Plus data-icon="inline-start" />
                <span>Thêm</span>
              </Button>
            </form>
          )}
        </div>

        {targetKeywords.length === 0 ? (
          <p className="text-xs text-ink-muted">Bạn có thể thêm từ khóa mục tiêu, hoặc viết luôn bên dưới.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {targetKeywords.map((kw) => {
              const matched = isKeywordMatched(content, kw);
              const isSelected = selectedKeyword === kw;
              return (
                <span key={kw} className="inline-flex items-center gap-0.5">
                  <ChoiceCard
                    variant="chip"
                    selected={isSelected}
                    onClick={() => setSelectedKeyword((prev) => (prev === kw ? null : kw))}
                    className={`h-7 px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold ${
                      matched ? 'bg-success-soft border-success-line text-success-ink' : ''
                    }`}
                  >
                    {matched && <Check className="size-3 shrink-0" />}
                    <span>{kw}</span>
                  </ChoiceCard>
                  {isCustomPrompt && (
                    <IconButton size="xs" label={`Xóa từ khóa ${kw}`} onClick={() => onRemoveKeyword(kw)}>
                      <X />
                    </IconButton>
                  )}
                </span>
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
                <p className="text-xs italic text-ink-muted mt-1">{selectedVocabInfo.example_sentence}</p>
              )}
            </div>
            <IconButton label={`Phát âm ${selectedVocabInfo.word}`} onClick={() => handleSpeak(selectedVocabInfo.word)}>
              <SpeakerHigh />
            </IconButton>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <Textarea
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          aria-label="Nội dung đoạn văn"
          placeholder="Viết bài bằng tiếng Anh tại đây. Từ khóa bạn đã dùng sẽ được đánh dấu ở phía trên."
          rows={11}
          className="min-h-[260px] resize-y border-0 bg-transparent px-0 py-0 text-base leading-[1.75] placeholder:text-sm focus-visible:ring-0"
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
            <FloppyDisk className="w-3.5 h-3.5" />
            <span>Lưu nháp</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!content.trim() || isSavingDraft}
            isLoading={isEvaluating}
            onClick={onEvaluate}
          >
            <span>{isEvaluating ? 'Đang chấm bài…' : 'Chấm bài với AI'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
