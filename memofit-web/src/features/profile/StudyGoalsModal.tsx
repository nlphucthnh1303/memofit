import React, { useState } from 'react';
import { X, Target, Clock, BookOpen, Award } from 'lucide-react';
import { analyticsService, type StudyGoals } from '../../services/analyticsService';
import { useToast } from '../../components/feedback/ToastContainer';

interface StudyGoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGoals: StudyGoals | null;
  onUpdated: (goals: StudyGoals) => void;
}

export const StudyGoalsModal: React.FC<StudyGoalsModalProps> = ({
  isOpen,
  onClose,
  currentGoals,
  onUpdated
}) => {
  const { showToast } = useToast();
  const [minutes, setMinutes] = useState(currentGoals?.daily_target_minutes || 15);
  const [words, setWords] = useState(currentGoals?.daily_words_target || 10);
  const [targetBand, setTargetBand] = useState(currentGoals?.target_band || 'B1');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const minuteOptions = [10, 15, 20, 30, 45, 60];
  const wordOptions = [5, 10, 15, 20, 30, 50];
  const cefrBands = [
    { code: 'A1', label: 'A1 - Mất gốc tiếng Anh' },
    { code: 'A2', label: 'A2 - Sơ cấp nền tảng' },
    { code: 'B1', label: 'B1 - Trung cấp độc lập (TOEIC 550+)' },
    { code: 'B2', label: 'B2 - Tự tin giao tiếp (TOEIC 750+)' },
    { code: 'C1', label: 'C1 - Thành thạo nâng cao (TOEIC 850+)' },
    { code: 'C2', label: 'C2 - Chuẩn bản ngữ' }
  ];

  const handleSave = async () => {
    try {
      setIsSubmitting(true);
      const updated = await analyticsService.updateStudyGoals({
        dailyTargetMinutes: minutes,
        dailyWordsTarget: words,
        targetBand
      });
      showToast('Cập nhật mục tiêu học tập thành công', 'success');
      onUpdated(updated);
      onClose();
    } catch (error: any) {
      showToast(error.message || 'Không thể lưu mục tiêu học tập', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#0a2533] border border-[#e1e5e8] dark:border-[#1c3b4a] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e1e5e8] dark:border-[#1c3b4a]">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-[#001e2b] dark:text-[#f9fbfa]">
              Cài Đặt Mục Tiêu Học Tập
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#7c8c9a] hover:bg-[#f4f7f6] dark:hover:bg-[#103242]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#5c6c7a] dark:text-[#a8b3bc] block mb-2">
              Thời gian học mỗi ngày
            </label>
            <div className="grid grid-cols-3 gap-2">
              {minuteOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMinutes(opt)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                    minutes === opt
                      ? 'border-[#00ed64] bg-[#00ed64]/10 text-[#00684a] dark:text-[#00ed64]'
                      : 'border-[#e1e5e8] dark:border-[#1c3b4a] text-[#5c6c7a] dark:text-[#a8b3bc] hover:border-slate-300'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{opt} phút</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#5c6c7a] dark:text-[#a8b3bc] block mb-2">
              Số từ vựng mới mỗi ngày
            </label>
            <div className="grid grid-cols-3 gap-2">
              {wordOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWords(opt)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                    words === opt
                      ? 'border-[#00ed64] bg-[#00ed64]/10 text-[#00684a] dark:text-[#00ed64]'
                      : 'border-[#e1e5e8] dark:border-[#1c3b4a] text-[#5c6c7a] dark:text-[#a8b3bc] hover:border-slate-300'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{opt} từ</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#5c6c7a] dark:text-[#a8b3bc] block mb-2">
              Mục tiêu chứng chỉ và trình độ
            </label>
            <div className="flex flex-col gap-2">
              {cefrBands.map((band) => (
                <button
                  key={band.code}
                  type="button"
                  onClick={() => setTargetBand(band.code)}
                  className={`p-3 rounded-xl text-xs font-semibold border text-left flex items-center justify-between transition-all ${
                    targetBand === band.code
                      ? 'border-[#00ed64] bg-[#00ed64]/10 text-[#00684a] dark:text-[#00ed64]'
                      : 'border-[#e1e5e8] dark:border-[#1c3b4a] text-[#5c6c7a] dark:text-[#a8b3bc] hover:border-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600" />
                    {band.label}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-[#0a2533] border border-[#e1e5e8] dark:border-[#1c3b4a]">
                    {band.code}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#f4f7f6] dark:bg-[#103242] border-t border-[#e1e5e8] dark:border-[#1c3b4a] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#5c6c7a] dark:text-[#a8b3bc] hover:text-[#001e2b] dark:hover:text-white"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-[#00ed64] hover:bg-[#00b545] text-[#001e2b] font-bold text-xs shadow-xs transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Đang lưu...' : 'Lưu Thay Đổi'}
          </button>
        </div>
      </div>
    </div>
  );
};
