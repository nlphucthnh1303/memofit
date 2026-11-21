import React, { useEffect, useState } from 'react';
import { Flame, Crown, LogOut, Target, Moon, Sun } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';
import { useToast } from '../feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { useTheme } from '../theme/ThemeProvider';
import { BrandMark } from '../brand/BrandMark';

interface HeaderProps {
  onOpenPayment?: () => void;
}

const iconButtonClass =
  'w-10 h-10 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-sunken transition-colors shrink-0';

export const Header: React.FC<HeaderProps> = ({ onOpenPayment }) => {
  const { streak, isPro, setActiveTab, refreshStreak } = useGameStore();
  const { user, logout } = useAuthStore();
  const { showToast } = useToast();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [targetBand, setTargetBand] = useState<string>('');

  useEffect(() => {
    if (user) {
      refreshStreak().catch((err) => {
        const apiError = err as ApiError;
        showToast(apiError?.message || 'Không thể tải chuỗi ngày học', 'error');
      });
      analyticsService
        .getStudyGoals()
        .then((data) => {
          if (data?.target_band && typeof data.target_band === 'string' && data.target_band.trim().length > 0) {
            setTargetBand(data.target_band.trim());
          }
        })
        .catch((err) => {
          const apiError = err as ApiError;
          showToast(apiError?.message || 'Không thể tải mục tiêu học tập', 'error');
        });
    }
  }, [user, refreshStreak, showToast]);

  return (
    <header className="sticky top-0 z-30 bg-ground border-b-2 border-line">
      <div className="h-16 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="lg:hidden">
            <BrandMark size={32} />
          </span>
          {targetBand && (
            <div
              title="Mục tiêu trình độ"
              className="flex items-center gap-1.5 h-9 px-3 rounded-xl border-2 border-line text-sm font-bold text-ink shrink-0"
            >
              <Target className="w-4 h-4 text-brand" strokeWidth={2.5} />
              <span className="hidden sm:inline text-ink-soft font-semibold">Mục tiêu</span>
              <span>{targetBand}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {streak !== null && (
            <div
              title="Chuỗi ngày học"
              className="flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-[15px] font-extrabold text-accent-ink dark:text-accent"
            >
              <Flame className="w-5 h-5 text-accent fill-accent" strokeWidth={2} />
              <span>{streak}</span>
            </div>
          )}

          {onOpenPayment && (
            <button
              type="button"
              onClick={onOpenPayment}
              title={isPro ? 'Gói PRO' : 'Nâng cấp PRO'}
              aria-label={isPro ? 'Gói PRO' : 'Nâng cấp PRO'}
              className={`h-9 px-2.5 sm:px-3 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                isPro
                  ? 'bg-accent-soft text-accent-ink'
                  : 'text-accent-ink dark:text-accent border-2 border-line hover:bg-accent-soft'
              }`}
            >
              <Crown className="w-[18px] h-[18px]" strokeWidth={2.25} />
              <span className="hidden sm:inline">{isPro ? 'Gói PRO' : 'Nâng cấp'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Chuyển đổi giao diện"
            className={`${iconButtonClass} lg:hidden`}
          >
            {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" strokeWidth={2.25} /> : <Moon className="w-5 h-5" strokeWidth={2.25} />}
          </button>

          {user && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                title="Hồ sơ cá nhân"
                aria-label="Hồ sơ cá nhân"
                className="w-9 h-9 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center font-extrabold text-sm hover:brightness-95 transition shrink-0 ml-1"
              >
                {user.username.charAt(0).toUpperCase()}
              </button>
              <button type="button" onClick={logout} title="Đăng xuất" aria-label="Đăng xuất" className={iconButtonClass}>
                <LogOut className="w-[18px] h-[18px]" strokeWidth={2.25} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
