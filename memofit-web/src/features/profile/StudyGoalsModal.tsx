import React, { useState } from 'react';
import { analyticsService, type StudyGoals } from '../../services/analyticsService';
import { type ApiError } from '../../services/apiClient';
import { useToast } from '../../components/feedback/ToastContainer';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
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
  `h-12 rounded-xl border-2 text-[15px] font-bold transition-colors ${
    isActive ? 'bg-brand-soft border-brand text-brand-ink' : 'bg-surface border-line text-ink-soft hover:bg-sunken'
  }`;

export const StudyGoalsModal: React.FC<StudyGoalsModalProps> = ({ isOpen, onClose, currentGoals, onUpdated }) => {
  const { showToast } = useToast();
  const [minutes, setMinutes] = useState(currentGoals?.daily_target_minutes || 15);
  const [words, setWords] = useState(currentGoals?.daily_words_target || 10);
  const [targetBand, setTargetBand] = useState(currentGoals?.target_band || 'B1');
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
      title="Cài đặt mục tiêu học tập"
      description="Chọn nhịp học phù hợp với bạn. Bạn có thể đổi lại bất cứ lúc nào."
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button onClick={handleSave} isLoading={isSubmitting}>
            {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className="text-[15px] font-bold text-ink mb-2.5">Thời gian học mỗi ngày</legend>
          <div className="grid grid-cols-3 gap-2">
            {minuteOptions.map((opt) => (
              <button key={opt} type="button" aria-pressed={minutes === opt} onClick={() => setMinutes(opt)} className={optionClass(minutes === opt)}>
                {opt} phút
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-[15px] font-bold text-ink mb-2.5">Số từ vựng mới mỗi ngày</legend>
          <div className="grid grid-cols-3 gap-2">
            {wordOptions.map((opt) => (
              <button key={opt} type="button" aria-pressed={words === opt} onClick={() => setWords(opt)} className={optionClass(words === opt)}>
                {opt} từ
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-[15px] font-bold text-ink mb-2.5">Trình độ mục tiêu</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CEFR_LEVELS.map((level) => {
              const isActive = targetBand === level.code;
              return (
                <button
                  key={level.code}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTargetBand(level.code)}
                  className={`flex items-center gap-3 h-14 px-3 rounded-xl border-2 text-left transition-colors ${
                    isActive ? 'bg-brand-soft border-brand' : 'bg-surface border-line hover:bg-sunken'
                  }`}
                >
                  <span
                    className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-sm font-extrabold ${
                      isActive ? 'bg-brand text-on-brand' : 'bg-sunken text-ink-soft'
                    }`}
                  >
                    {level.code}
                  </span>
                  <span className={`text-[15px] font-bold ${isActive ? 'text-brand-ink' : 'text-ink'}`}>{level.descriptor}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </Modal>
  );
};
