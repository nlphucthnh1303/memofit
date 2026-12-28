import React, { useCallback, useEffect, useState } from 'react';
import { MagnifyingGlass, SpeakerHigh, Trash, PencilSimple, Check, Plus } from '@phosphor-icons/react';
import { vocabularyService, type SavedVocabulary } from '../../services/vocabularyService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { useToast } from '../../components/feedback/ToastContainer';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { useSpeech } from '../../hooks/useSpeech';
import { type ApiError } from '../../services/apiClient';

export const NotebookView: React.FC = () => {
  const { showToast } = useToast();
  const { speak } = useSpeech();
  const [savedList, setSavedList] = useState<SavedVocabulary[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPos, setSelectedPos] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNoteText, setEditNoteText] = useState('');

  const [newWord, setNewWord] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newPos, setNewPos] = useState('noun');
  const [newNote, setNewNote] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const loadSaved = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await vocabularyService.getSavedVocabularies();
      setSavedList(data);
    } catch (err) {
      setLoadError((err as ApiError)?.message || 'Không thể tải sổ tay từ vựng');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleSpeak = (text: string, audioUrl?: string | null) => {
    speak(text, 1, audioUrl);
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaning.trim()) return;
    setIsAdding(true);
    try {
      const created = await vocabularyService.personalSaveVocabulary({
        word: newWord.trim(),
        meaning: newMeaning.trim(),
        pos: newPos,
        personalNote: newNote.trim() || undefined
      });
      setSavedList((prev) => [created, ...prev]);
      setNewWord('');
      setNewMeaning('');
      setNewNote('');
      showToast('Đã thêm từ vào sổ tay', 'success');
    } catch (err) {
      showToast((err as ApiError)?.message || 'Không thể lưu từ mới', 'error');
    } finally {
      setIsAdding(false);
    }
  };

  const handleSaveNote = async (vocabId: number) => {
    try {
      await vocabularyService.updateSavedVocabularyNote(vocabId, editNoteText);
      setSavedList((prev) =>
        prev.map((item) => (item.vocabulary_id === vocabId ? { ...item, personal_note: editNoteText } : item))
      );
      setEditingId(null);
      showToast('Đã cập nhật ghi chú', 'success');
    } catch (err) {
      showToast((err as ApiError)?.message || 'Không thể cập nhật ghi chú', 'error');
    }
  };

  const handleRemove = async (vocabId: number) => {
    try {
      await vocabularyService.removeSavedVocabulary(vocabId);
      setSavedList((prev) => prev.filter((item) => item.vocabulary_id !== vocabId));
      showToast('Đã xóa từ khỏi sổ tay', 'success');
    } catch (err) {
      showToast((err as ApiError)?.message || 'Không thể xóa từ vựng', 'error');
    }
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

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (loadError) {
    return <ErrorAlert title="Không tải được sổ tay" message={loadError} onRetry={loadSaved} />;
  }

  return (
    <div className="flex flex-col gap-6" data-testid="notebook-view">
      <PageHeader
        title="Sổ tay từ vựng cá nhân"
        description={`${savedList.length} từ vựng đã lưu kèm ghi chú riêng`}
      />

      <Card>
        <CardContent className="pt-5">
          <form onSubmit={handleAddWord} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="nb-word" className="text-xs font-bold text-ink-soft">Từ vựng</label>
              <input
                id="nb-word"
                type="text"
                required
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="VD: negotiate"
                className="h-9 px-3 rounded-xl border-2 border-line bg-surface text-sm text-ink"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nb-meaning" className="text-xs font-bold text-ink-soft">Nghĩa</label>
              <input
                id="nb-meaning"
                type="text"
                required
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                placeholder="Đàm phán"
                className="h-9 px-3 rounded-xl border-2 border-line bg-surface text-sm text-ink"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nb-pos" className="text-xs font-bold text-ink-soft">Từ loại</label>
              <select
                id="nb-pos"
                value={newPos}
                onChange={(e) => setNewPos(e.target.value)}
                className="h-9 px-3 rounded-xl border-2 border-line bg-surface text-sm text-ink"
              >
                <option value="noun">Danh từ (noun)</option>
                <option value="verb">Động từ (verb)</option>
                <option value="adj">Tính từ (adj)</option>
                <option value="adv">Trạng từ (adv)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nb-note" className="text-xs font-bold text-ink-soft">Ghi chú</label>
              <input
                id="nb-note"
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Ghi chú cách nhớ"
                className="h-9 px-3 rounded-xl border-2 border-line bg-surface text-sm text-ink"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={isAdding}>
              <Plus data-icon="inline-start" />
              <span>{isAdding ? 'Đang lưu...' : 'Thêm từ'}</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm từ vựng hoặc nghĩa..."
            className="w-full h-9 pl-9 pr-3 rounded-xl border-2 border-line bg-surface text-sm text-ink"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['ALL', 'noun', 'verb', 'adj', 'adv'].map((pos) => (
            <Button
              key={pos}
              size="sm"
              variant={selectedPos === pos ? 'primary' : 'secondary'}
              onClick={() => setSelectedPos(pos)}
            >
              {pos === 'ALL' ? 'Tất cả' : pos}
            </Button>
          ))}
        </div>
      </div>

      {filteredList.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-sm text-ink-soft">
            Chưa có từ vựng nào phù hợp trong sổ tay.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredList.map((item) => {
            const vocab = item.vocabulary;
            if (!vocab) return null;
            const isEditing = editingId === item.vocabulary_id;
            return (
              <Card key={item.id} data-testid="notebook-card">
                <CardContent className="pt-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-extrabold text-ink">{vocab.word}</span>
                      {vocab.pos && <Badge variant="neutral">{vocab.pos}</Badge>}
                      {vocab.ipa && <span className="text-xs text-ink-muted font-mono">{vocab.ipa}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" aria-label="Phát âm" onClick={() => handleSpeak(vocab.word, vocab.audio_url)}>
                        <SpeakerHigh className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Xóa"
                        onClick={() => handleRemove(item.vocabulary_id)}
                      >
                        <Trash className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-ink">{vocab.meaning}</p>

                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label="Chỉnh sửa ghi chú"
                        value={editNoteText}
                        onChange={(e) => setEditNoteText(e.target.value)}
                        className="flex-1 h-8 px-2.5 rounded-lg border border-line bg-surface text-xs text-ink"
                      />
                      <Button size="sm" variant="primary" aria-label="Lưu ghi chú" onClick={() => handleSaveNote(item.vocabulary_id)}>
                        <Check className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-line text-xs text-ink-soft">
                      <span>{item.personal_note || 'Chưa có ghi chú riêng'}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Sửa ghi chú"
                        onClick={() => {
                          setEditingId(item.vocabulary_id);
                          setEditNoteText(item.personal_note || '');
                        }}
                      >
                        <PencilSimple className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
