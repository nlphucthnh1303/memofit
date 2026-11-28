import React, { useState } from 'react';
import { analyticsService, type StudyGoals } from '../../services/analyticsService';
import { type ApiError } from '../../services/apiClient';
import { useToast } from '../../components/feedback/ToastContainer';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/button';
import { DatePicker } from '../../components/ui/date-picker';
import { CEFR_LEVELS } from '../../constants/cefrLevels';

interface StudyGoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGoals: StudyGoals | null;
  onUpdated: (goals: StudyGoals) => void;
}

const minuteOptions = [10, 15, 20, 30, 45, 60];
const wordOptions = [5, 10, 15, 20, 30, 50];

const optionClass = (isActive: boolean) =>
  `h-10 rounded-xl border-2 text-sm font-bold transition-colors tabular-nums ${
    isActive
      ? 'bg-brand-soft border-brand-line text-brand-ink'
      : 'bg-surface border-line-strong text-ink-soft hover:bg-sunken'
  }`;

export const StudyGoalsModal: React.FC<StudyGoalsModalProps> = ({ isOpen, onClose, currentGoals, onUpdated }) => {
  const { showToast } = useToast();
  const [minutes, setMinutes] = useState(currentGoals?.daily_target_minutes || 15);
  const [words, setWords] = useState(currentGoals?.daily_words_target || 10);
  const [targetBand, setTargetBand] = useState(currentGoals?.target_band || 'B1');
  const [examDate, setExamDate] = useState<Date | undefined>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 2);
    return d;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    } catch (error) {
      const apiError = error as ApiError;
      showToast(apiError?.message || 'Không thể lưu mục tiêu học tập', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cài đặt mục tiêu ôn thi TOEIC"
      description="Chọn nhịp học và ngày thi dự kiến để Memofit nhắc lịch SM-2 phù hợp."
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Hủy
          </Button>
          <Button size="sm" onClick={handleSave} isLoading={isSubmitting}>
            {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Thời gian học mỗi ngày</legend>
          <div className="grid grid-cols-3 gap-2">
            {minuteOptions.map((opt) => (
              <button key={opt} type="button" aria-pressed={minutes === opt} onClick={() => setMinutes(opt)} className={optionClass(minutes === opt)}>
                {opt} phút
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Số từ vựng mới mỗi ngày</legend>
          <div className="grid grid-cols-3 gap-2">
            {wordOptions.map((opt) => (
              <button key={opt} type="button" aria-pressed={words === opt} onClick={() => setWords(opt)} className={optionClass(words === opt)}>
                {opt} từ
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-ink">Ngày dự kiến thi TOEIC</span>
          <DatePicker value={examDate} onChange={setExamDate} placeholder="Chọn ngày thi dự kiến" />
        </div>

        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Trình độ mục tiêu</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CEFR_LEVELS.map((level) => {
              const isActive = targetBand === level.code;
              return (
                <button
                  key={level.code}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTargetBand(level.code)}
                  className={`flex items-center gap-3 h-12 px-3 rounded-xl border-2 text-left transition-colors ${
                    isActive ? 'bg-brand-soft border-brand-line' : 'bg-surface border-line-strong hover:bg-sunken'
                  }`}
                >
                  <span
                    className={`size-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-extrabold ${
                      isActive ? 'bg-brand text-on-brand' : 'bg-sunken text-ink-soft'
                    }`}
                  >
                    {level.code}
                  </span>
                  <span className={`text-sm font-semibold ${isActive ? 'text-brand-ink' : 'text-ink'}`}>{level.descriptor}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </Modal>
  );
};
