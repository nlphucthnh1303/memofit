import React, { useState } from 'react';
import { analyticsService, type StudyGoals } from '../../services/analyticsService';
import { type ApiError } from '../../services/apiClient';
import { useToast } from '../../components/feedback/ToastContainer';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/button';
import { DatePicker } from '../../components/ui/date-picker';
import { CEFR_LEVELS } from '../../constants/cefrLevels';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import studyGoals from '../../content/studyGoals.json';

interface StudyGoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGoals: StudyGoals | null;
  onUpdated: (goals: StudyGoals) => void;
}

const { minuteOptions, wordOptions } = studyGoals;
const optionClass = 'h-10 text-center text-sm font-bold tabular-nums';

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
      title="Cài đặt mục tiêu"
      description="Chọn nhịp học và ngày thi dự kiến để Memofit xếp lịch ôn tập phù hợp."
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Hủy
          </Button>
          <Button size="sm" onClick={handleSave} isLoading={isSubmitting}>
            {isSubmitting ? 'Đang lưu…' : 'Lưu thay đổi'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Thời gian học mỗi ngày</legend>
          <div className="grid grid-cols-3 gap-2">
            {minuteOptions.map((opt) => (
              <ChoiceCard key={opt} variant="tile" selected={minutes === opt} onClick={() => setMinutes(opt)} className={optionClass}>
                {opt} phút
              </ChoiceCard>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Số từ vựng mới mỗi ngày</legend>
          <div className="grid grid-cols-3 gap-2">
            {wordOptions.map((opt) => (
              <ChoiceCard key={opt} variant="tile" selected={words === opt} onClick={() => setWords(opt)} className={optionClass}>
                {opt} từ
              </ChoiceCard>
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
                <ChoiceCard
                  key={level.code}
                  variant="tile"
                  selected={isActive}
                  onClick={() => setTargetBand(level.code)}
                  className="flex items-center gap-3 h-12 px-3"
                >
                  <span
                    className={`size-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-extrabold ${
                      isActive ? 'bg-brand text-on-brand' : 'bg-active text-ink-soft'
                    }`}
                  >
                    {level.code}
                  </span>
                  <span className={`text-sm font-semibold ${isActive ? 'text-brand-ink' : 'text-ink'}`}>{level.descriptor}</span>
                </ChoiceCard>
              );
            })}
          </div>
        </fieldset>
      </div>
    </Modal>
  );
};
