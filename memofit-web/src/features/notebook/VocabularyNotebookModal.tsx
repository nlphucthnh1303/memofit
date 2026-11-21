import React, { useEffect, useState } from "react";
import { X, Search, Volume2, Trash2, Edit3, Check, BookMarked, BookmarkX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { vocabularyService, type SavedVocabulary } from "../../services/vocabularyService";
import { Skeleton } from "../../components/feedback/Skeleton";

interface VocabularyNotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VocabularyNotebookModal: React.FC<VocabularyNotebookModalProps> = ({
  isOpen,
  onClose
}) => {
  const [savedList, setSavedList] = useState<SavedVocabulary[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPos, setSelectedPos] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNoteText, setEditNoteText] = useState("");

  const loadSaved = async () => {
    setIsLoading(true);
    try {
      const data = await vocabularyService.getSavedVocabularies();
      setSavedList(data);
    } catch (err) {
      setSavedList([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSaved();
    }
  }, [isOpen]);

  const handleSpeak = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleRemove = async (vocabId: number) => {
    try {
      await vocabularyService.removeSavedVocabulary(vocabId);
      setSavedList((prev) => prev.filter((item) => item.vocabulary_id !== vocabId));
    } catch (err) {}
  };

  const handleStartEdit = (saved: SavedVocabulary) => {
    setEditingId(saved.vocabulary_id);
    setEditNoteText(saved.personal_note || "");
  };

  const handleSaveNote = async (vocabId: number) => {
    try {
      await vocabularyService.updateSavedVocabularyNote(vocabId, editNoteText);
      setSavedList((prev) =>
        prev.map((item) =>
          item.vocabulary_id === vocabId
            ? { ...item, personal_note: editNoteText }
            : item
        )
      );
      setEditingId(null);
    } catch (err) {}
  };

  const filteredList = savedList.filter((item) => {
    const vocab = item.vocabulary;
    if (!vocab) return false;
    const matchesSearch =
      vocab.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vocab.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPos = selectedPos === "ALL" || vocab.pos === selectedPos;
    return matchesSearch && matchesPos;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[85vh] z-10"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <BookMarked className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Sổ Tay Từ Vựng Cá Nhân</h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {savedList.length} từ đã lưu vào kho tri thức của bạn
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm từ vựng hoặc nghĩa..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-emerald-500 transition"
                />
              </div>

              <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                {["ALL", "noun", "verb", "adjective", "adverb"].map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setSelectedPos(pos)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${
                      selectedPos === pos
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {pos === "ALL" ? "Tất cả" : pos}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-20 w-full rounded-2xl" />
                  <Skeleton className="h-20 w-full rounded-2xl" />
                  <Skeleton className="h-20 w-full rounded-2xl" />
                </div>
              ) : filteredList.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <BookmarkX className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Chưa có từ vựng nào trong danh sách</p>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Khi học các bài đọc hoặc luyện tập từ vựng, nhấn vào biểu tượng Bookmark để lưu vào sổ tay cá nhân.
                  </p>
                </div>
              ) : (
                filteredList.map((item) => {
                  const vocab = item.vocabulary;
                  const isEditing = editingId === item.vocabulary_id;

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-base text-slate-900">{vocab.word}</span>
                            {vocab.pos && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold text-[10px] uppercase">
                                {vocab.pos}
                              </span>
                            )}
                            {vocab.ipa && (
                              <span className="text-xs text-slate-400 font-mono">/{vocab.ipa}/</span>
                            )}
                            <button
                              onClick={() => handleSpeak(vocab.word)}
                              className="text-slate-400 hover:text-emerald-600 transition"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-slate-700 mt-1">{vocab.meaning}</p>
                          {vocab.example_sentence && (
                            <p className="text-xs text-slate-500 italic mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                              "{vocab.example_sentence}"
                              {vocab.example_meaning && (
                                <span className="block text-slate-400 font-normal not-italic mt-0.5">
                                  {vocab.example_meaning}
                                </span>
                              )}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => handleRemove(item.vocabulary_id)}
                          className="text-slate-300 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 transition"
                          title="Xóa khỏi sổ tay"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pt-2 border-t border-slate-100 text-xs">
                        {isEditing ? (
                          <div className="flex gap-2 items-center">
                            <input
                              type="text"
                              value={editNoteText}
                              onChange={(e) => setEditNoteText(e.target.value)}
                              placeholder="Ghi chú cá nhân..."
                              className="flex-1 px-3 py-1.5 border border-emerald-400 rounded-lg text-xs focus:outline-hidden"
                            />
                            <button
                              onClick={() => handleSaveNote(item.vocabulary_id)}
                              className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-semibold flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Lưu
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-slate-500">
                            <span className="italic">
                              {item.personal_note ? `Ghi chú: ${item.personal_note}` : "Chưa có ghi chú riêng"}
                            </span>
                            <button
                              onClick={() => handleStartEdit(item)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline"
                            >
                              <Edit3 className="w-3 h-3" />
                              {item.personal_note ? "Sửa ghi chú" : "Thêm ghi chú"}
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
