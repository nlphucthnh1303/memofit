import React, { useEffect, useState } from 'react';
import { Flame, Crown, LogOut, Target } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';
import { useToast } from '../feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';

interface HeaderProps {
  onOpenPayment?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPayment }) => {
  const { streak, isPro, setActiveTab, refreshStreak } = useGameStore();
  const { user, logout } = useAuthStore();
  const { showToast } = useToast();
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
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 py-2.5 flex items-center justify-between w-full transition-colors">
      <div className="flex items-center gap-2 min-w-0">
        {targetBand && (
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
            <Target className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">Mục tiêu {targetBand}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {streak !== null && (
          <div className="flex items-center gap-1 px-2.5 sm:px-3 py-1 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 rounded-xl text-xs font-semibold text-amber-600 dark:text-amber-400 shrink-0" title="Chuỗi ngày học">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>{streak}</span>
          </div>
        )}

        {onOpenPayment && (
          <button
            onClick={onOpenPayment}
            className={`p-1.5 sm:px-3 sm:py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shrink-0 ${
              isPro
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700/60'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
            }`}
            title={isPro ? 'Gói PRO' : 'Nâng cấp PRO'}
          >
            <Crown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isPro ? 'GÓI PRO' : 'NÂNG CẤP PRO'}</span>
          </button>
        )}

        {user && (
          <div className="flex items-center gap-1 sm:gap-2 pl-1.5 sm:pl-2 border-l border-slate-200 dark:border-slate-800 shrink-0">
            <button
              onClick={() => setActiveTab('profile')}
              className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs hover:border-slate-400 transition shrink-0"
              title="Hồ sơ cá nhân"
            >
              {user.username.charAt(0).toUpperCase()}
            </button>
            <button
              onClick={logout}
              className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
              title="Đăng xuất"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
