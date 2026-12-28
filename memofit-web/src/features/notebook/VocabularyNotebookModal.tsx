import React, { useEffect, useState, useCallback } from 'react';
import { MagnifyingGlass, SpeakerHigh, Trash, PencilSimple, Check, BookmarkSimple, PencilSimpleLine } from '@phosphor-icons/react';
import { vocabularyService, type SavedVocabulary } from '../../services/vocabularyService';
import { useGameStore } from '../../stores/gameStore';
import { Skeleton } from '../../components/feedback/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { useSpeech } from '../../hooks/useSpeech';

interface VocabularyNotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VocabularyNotebookModal: React.FC<VocabularyNotebookModalProps> = ({ isOpen, onClose }) => {
  const { openWritingStudio } = useGameStore();
  const { speak } = useSpeech();
  const [savedList, setSavedList] = useState<SavedVocabulary[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPos, setSelectedPos] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNoteText, setEditNoteText] = useState('');

  const loadSaved = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await vocabularyService.getSavedVocabularies();
      setSavedList(data);
    } catch {
      setSavedList([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadSaved();
    }
  }, [isOpen, loadSaved]);

  const handleSpeak = (text: string, audioUrl?: string | null) => {
    speak(text, 1, audioUrl);
  };

  const handleRemove = async (vocabId: number) => {
    try {
      await vocabularyService.removeSavedVocabulary(vocabId);
      setSavedList((prev) => prev.filter((item) => item.vocabulary_id !== vocabId));
    } catch {}
  };

  const handleStartEdit = (saved: SavedVocabulary) => {
    setEditingId(saved.vocabulary_id);
    setEditNoteText(saved.personal_note || '');
  };

  const handleSaveNote = async (vocabId: number) => {
    try {
      await vocabularyService.updateSavedVocabularyNote(vocabId, editNoteText);
      setSavedList((prev) =>
        prev.map((item) => (item.vocabulary_id === vocabId ? { ...item, personal_note: editNoteText } : item))
      );
      setEditingId(null);
    } catch {}
  };

  const filteredList = savedList.filter((item) => {
    const vocab = item.vocabulary;
    if (!vocab) return false;
    const matchesSearch =
      vocab.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vocab.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPos = selectedPos === 'ALL' || vocab.pos === selectedPos;
    return matchesSearch && matchesPos;
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sổ tay từ vựng cá nhân"
      description={`${savedList.length} từ vựng đã lưu để ôn tập và vận dụng khi viết`}
      maxWidth="xl"
      footer={
        filteredList.length > 0 ? (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">Chọn tối đa 6 từ đầu tiên để luyện viết đoạn văn</span>
            <Button
              size="sm"
              onClick={() => {
                openWritingStudio({
                  title: 'Luyện viết từ sổ tay cá nhân',
                  targetKeywords: filteredList.slice(0, 6).map((item) => item.vocabulary.word)
                });
                onClose();
              }}
            >
              <PencilSimpleLine className="w-3.5 h-3.5" />
              <span>Viết đoạn văn với từ đã lưu</span>
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <MagnifyingGlass className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm từ vựng hoặc nghĩa..."
              className="w-full h-9 pl-9 pr-3 bg-surface border border-line-strong rounded-lg text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand"
            />
          </div>

          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {['ALL', 'noun', 'verb', 'adjective', 'adverb'].map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setSelectedPos(pos)}
                className={`h-9 px-3 rounded-lg border text-xs font-medium capitalize transition-colors shrink-0 ${
                  selectedPos === pos
                    ? 'bg-brand-soft border-brand-line text-brand-ink'
                    : 'bg-surface border-line text-ink-soft hover:bg-sunken'
                }`}
              >
                {pos === 'ALL' ? 'Tất cả' : pos}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 max-h-[52vh] overflow-y-auto pr-1">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-10 text-center space-y-2.5">
              <BookmarkSimple className="w-10 h-10 text-ink-muted mx-auto" />
              <p className="text-sm font-semibold text-ink">Chưa có từ vựng nào trong danh sách</p>
              <p className="text-xs text-ink-soft max-w-sm mx-auto leading-relaxed">
                Nhấn biểu tượng lưu trên thẻ từ vựng hoặc sau khi AI chấm đoạn văn để đưa từ vào sổ tay cá nhân.
              </p>
            </div>
          ) : (
            filteredList.map((item) => {
              const vocab = item.vocabulary;
              const isEditing = editingId === item.vocabulary_id;

              return (
                <div key={item.id} className="p-4 rounded-xl border border-line bg-sunken/40 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-base text-ink">{vocab.word}</span>
                        {vocab.pos && (
                          <Badge variant="outline" size="sm">
                            {vocab.pos}
                          </Badge>
                        )}
                        {vocab.ipa && <span className="text-xs text-ink-muted font-mono">{vocab.ipa}</span>}
                        <button
                          type="button"
                          onClick={() => handleSpeak(vocab.word, vocab.audio_url)}
                          aria-label={`Phát âm ${vocab.word}`}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-ink-muted hover:text-brand hover:bg-brand-soft transition-colors"
                        >
                          <SpeakerHigh className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-ink-soft mt-1">{vocab.meaning}</p>
                      {vocab.example_sentence && (
                        <p className="text-xs text-ink-muted mt-1.5 font-serif italic">"{vocab.example_sentence}"</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(item.vocabulary_id)}
                      className="text-ink-muted hover:text-danger p-1.5 rounded-lg hover:bg-danger-soft transition-colors"
                      title="Xóa khỏi sổ tay"
                      aria-label={`Xóa ${vocab.word}`}
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="pt-2 border-t border-line text-xs">
                    {isEditing ? (
                      <div className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={editNoteText}
                          onChange={(e) => setEditNoteText(e.target.value)}
                          placeholder="Ghi chú cá nhân..."
                          className="flex-1 h-8 px-2.5 bg-surface border border-brand rounded-md text-xs text-ink focus:outline-none"
                        />
                        <Button size="sm" onClick={() => handleSaveNote(item.vocabulary_id)}>
                          <Check className="w-3.5 h-3.5" />
                          <span>Lưu</span>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                          Hủy
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-ink-muted">
                        <span>{item.personal_note ? `Ghi chú: ${item.personal_note}` : 'Chưa có ghi chú riêng'}</span>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand-ink hover:underline"
                        >
                          <PencilSimple className="w-3 h-3" />
                          <span>{item.personal_note ? 'Sửa ghi chú' : 'Thêm ghi chú'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};
