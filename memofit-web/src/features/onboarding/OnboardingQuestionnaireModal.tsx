import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/button';
import { FormError } from '../../components/ui/FormError';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';
import { type ApiError } from '../../services/apiClient';
import { CEFR_LEVELS } from '../../constants/cefrLevels';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import studyGoals from '../../content/studyGoals.json';

export interface OnboardingQuestionnaireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

const timeGoals = studyGoals.onboardingTimeGoals;

export const OnboardingQuestionnaireModal: React.FC<OnboardingQuestionnaireModalProps> = ({ isOpen, onClose, onCompleted }) => {
  const [targetBand, setTargetBand] = useState<string>('B2');
  const [dailyMinutes, setDailyMinutes] = useState<number>(15);
  const [skillTrack, setSkillTrack] = useState<'TWO_SKILLS' | 'FOUR_SKILLS'>('FOUR_SKILLS');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const setOnboarded = useAuthStore((state) => state.setOnboarded);

  const handleFinish = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await analyticsService.updateStudyGoals({
        targetBand,
        dailyTargetMinutes: dailyMinutes,
        skillTrack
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
      title="Đặt mục tiêu học tập"
      description="Memofit dùng mục tiêu này để chọn bài luyện phù hợp với bạn. Bạn có thể đổi lại bất cứ lúc nào."
      maxWidth="lg"
      showCloseButton={false}
    >
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Bạn muốn đạt trình độ CEFR nào?</legend>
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
                    className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-extrabold ${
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

        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Bạn muốn luyện theo lộ trình nào?</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <ChoiceCard
              variant="tile"
              selected={skillTrack === 'TWO_SKILLS'}
              onClick={() => setSkillTrack('TWO_SKILLS')}
              className="flex flex-col items-start gap-0.5 p-3"
            >
              <span className={`text-sm font-bold ${skillTrack === 'TWO_SKILLS' ? 'text-brand-ink' : 'text-ink'}`}>
                Hệ 2 kỹ năng (Nghe & Đọc)
              </span>
              <span className="text-xs text-ink-soft">Nền tảng, Listening P1-4 và Reading P5-7</span>
            </ChoiceCard>
            <ChoiceCard
              variant="tile"
              selected={skillTrack === 'FOUR_SKILLS'}
              onClick={() => setSkillTrack('FOUR_SKILLS')}
              className="flex flex-col items-start gap-0.5 p-3"
            >
              <span className={`text-sm font-bold ${skillTrack === 'FOUR_SKILLS' ? 'text-brand-ink' : 'text-ink'}`}>
                Hệ 4 kỹ năng (Đầy đủ)
              </span>
              <span className="text-xs text-ink-soft">Bao gồm cả Speaking AI và Writing AI</span>
            </ChoiceCard>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Mỗi ngày bạn có thể dành bao lâu?</legend>
          <div className="grid grid-cols-3 gap-2">
            {timeGoals.map((t) => {
              const isActive = dailyMinutes === t.minutes;
              return (
                <ChoiceCard
                  key={t.minutes}
                  variant="tile"
                  selected={isActive}
                  onClick={() => setDailyMinutes(t.minutes)}
                  className="py-2.5 px-2 text-center"
                >
                  <span className={`block text-sm font-bold ${isActive ? 'text-brand-ink' : 'text-ink'}`}>{t.label}</span>
                  <span className="block text-xs text-ink-muted mt-0.5">{t.sub}</span>
                </ChoiceCard>
              );
            })}
          </div>
        </fieldset>

        {error && <FormError message={error} />}

        <Button size="lg" fullWidth isLoading={isLoading} onClick={handleFinish}>
          Lưu và bắt đầu học
        </Button>
      </div>
    </Modal>
  );
};
