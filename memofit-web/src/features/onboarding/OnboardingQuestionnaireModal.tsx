import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';

export interface OnboardingQuestionnaireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

export const OnboardingQuestionnaireModal: React.FC<OnboardingQuestionnaireModalProps> = ({
  isOpen,
  onClose,
  onCompleted
}) => {
  const [targetBand, setTargetBand] = useState<string>('B2');
  const [dailyMinutes, setDailyMinutes] = useState<number>(15);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const setOnboarded = useAuthStore((state) => state.setOnboarded);

  const cefrBands = [
    { code: 'A1', title: 'A1 - Căn bản', desc: 'TOEIC ~120 - 220' },
    { code: 'A2', title: 'A2 - Sơ cấp', desc: 'TOEIC ~225 - 545' },
    { code: 'B1', title: 'B1 - Trung cấp', desc: 'TOEIC ~550 - 780' },
    { code: 'B2', title: 'B2 - Trung cao cấp', desc: 'TOEIC ~785 - 940' },
    { code: 'C1', title: 'C1 - Cao cấp', desc: 'TOEIC ~945 - 990' },
    { code: 'C2', title: 'C2 - Thành thạo', desc: 'Gần như bản ngữ' }
  ];

  const timeGoals = [
    { minutes: 10, label: '10 phút / ngày', sub: 'Thong thả & bền bỉ' },
    { minutes: 15, label: '15 phút / ngày', sub: 'Tiêu chuẩn vàng' },
    { minutes: 30, label: '30 phút / ngày', sub: 'Bứt phá thần tốc' }
  ];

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
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu mục tiêu học tập');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Khảo sát mục tiêu học tập"
      description="Giúp Memofit cá nhân hóa bài học và đề xuất lịch học phù hợp nhất"
      maxWidth="md"
      showCloseButton={false}
    >
      <div className="flex flex-col gap-6 mt-3">
        <div>
          <label className="text-xs font-bold text-[#1c2d38] dark:text-[#c1ccd6] uppercase tracking-wider block mb-3">
            1. Mục tiêu trình độ CEFR của bạn
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cefrBands.map((b) => (
              <div
                key={b.code}
                onClick={() => setTargetBand(b.code)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  targetBand === b.code
                    ? 'border-[#00ed64] bg-[#00ed64]/10 text-[#001e2b] dark:text-[#f9fbfa]'
                    : 'border-[#e1e5e8] dark:border-[#1c3b4a] hover:border-[#7c8c9a] bg-white dark:bg-[#0a2533]'
                }`}
              >
                <div className="font-bold text-sm text-[#001e2b] dark:text-[#f9fbfa]">{b.title}</div>
                <div className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] mt-0.5">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-[#1c2d38] dark:text-[#c1ccd6] uppercase tracking-wider block mb-3">
            2. Thời gian bạn có thể dành mỗi ngày
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {timeGoals.map((t) => (
              <div
                key={t.minutes}
                onClick={() => setDailyMinutes(t.minutes)}
                className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                  dailyMinutes === t.minutes
                    ? 'border-[#00ed64] bg-[#00ed64]/10 text-[#001e2b] dark:text-[#f9fbfa]'
                    : 'border-[#e1e5e8] dark:border-[#1c3b4a] hover:border-[#7c8c9a] bg-white dark:bg-[#0a2533]'
                }`}
              >
                <div className="font-bold text-xs text-[#001e2b] dark:text-[#f9fbfa]">{t.label}</div>
                <div className="text-[11px] text-[#5c6c7a] dark:text-[#a8b3bc] mt-0.5">{t.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-xs text-[#ea2b2b] bg-[#fee2e2]/60 dark:bg-[#3d1414]/60 p-2.5 rounded-lg border border-[#ea2b2b]/30 text-center">
            {error}
          </div>
        )}

        <Button
          type="button"
          variant="primary"
          size="md"
          isLoading={isLoading}
          onClick={handleFinish}
          className="w-full mt-2"
        >
          Kích hoạt lộ trình học ngay
        </Button>
      </div>
    </Modal>
  );
};
