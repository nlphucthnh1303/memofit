import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { FormError } from '../../components/ui/FormError';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';
import { type ApiError } from '../../services/apiClient';
import { CEFR_LEVELS } from '../../constants/cefrLevels';

export interface OnboardingQuestionnaireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

const timeGoals = [
  { minutes: 10, label: '10 phút', sub: 'Thong thả, bền bỉ' },
  { minutes: 15, label: '15 phút', sub: 'Nhịp vừa phải' },
  { minutes: 30, label: '30 phút', sub: 'Tăng tốc' }
];

export const OnboardingQuestionnaireModal: React.FC<OnboardingQuestionnaireModalProps> = ({ isOpen, onClose, onCompleted }) => {
  const [targetBand, setTargetBand] = useState<string>('B2');
  const [dailyMinutes, setDailyMinutes] = useState<number>(15);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const setOnboarded = useAuthStore((state) => state.setOnboarded);

  const handleFinish = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await analyticsService.updateStudyGoals({
        targetBand,
        dailyTargetMinutes: dailyMinutes
      });
      setOnboarded(true);
      onCompleted();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError?.message || 'Không thể lưu mục tiêu học tập');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Khảo sát mục tiêu học tập"
      description="Giúp Memofit chọn bài học và nhịp ôn tập phù hợp với bạn"
      maxWidth="lg"
      showCloseButton={false}
    >
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className="text-[15px] font-bold text-ink mb-2.5">Bạn muốn đạt trình độ CEFR nào?</legend>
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

        <fieldset>
          <legend className="text-[15px] font-bold text-ink mb-2.5">Mỗi ngày bạn có thể dành bao lâu?</legend>
          <div className="grid grid-cols-3 gap-2">
            {timeGoals.map((t) => {
              const isActive = dailyMinutes === t.minutes;
              return (
                <button
                  key={t.minutes}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setDailyMinutes(t.minutes)}
                  className={`py-3 px-2 rounded-xl border-2 text-center transition-colors ${
                    isActive ? 'bg-brand-soft border-brand' : 'bg-surface border-line hover:bg-sunken'
                  }`}
                >
                  <span className={`block text-base font-extrabold ${isActive ? 'text-brand-ink' : 'text-ink'}`}>{t.label}</span>
                  <span className="block text-[13px] text-ink-muted mt-0.5">{t.sub}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {error && <FormError message={error} />}

        <Button size="lg" fullWidth isLoading={isLoading} onClick={handleFinish}>
          Kích hoạt lộ trình học ngay
        </Button>
      </div>
    </Modal>
  );
};
