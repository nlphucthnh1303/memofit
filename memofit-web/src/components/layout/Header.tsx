import React, { useEffect, useState } from 'react';
import { Flame, Crown, LogOut, Target, Moon, Sun, Sparkles, UserRound } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';
import { useToast } from '../feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { useTheme } from '../theme/ThemeProvider';
import { BrandMark } from '../brand/BrandMark';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { navItems } from './navItems';

interface HeaderProps {
  onOpenPayment?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPayment }) => {
  const { streak, isPro, aiCreditsRemaining, activeTab, setActiveTab, refreshStreak, refreshAccessContext } =
    useGameStore();
  const { user, logout } = useAuthStore();
  const { showToast } = useToast();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [targetBand, setTargetBand] = useState<string>('');

  const currentNav = navItems.find((item) => item.id === activeTab);

  useEffect(() => {
    if (user) {
      refreshStreak().catch((err) => {
        const apiError = err as ApiError;
        showToast(apiError?.message || 'Không thể tải chuỗi ngày học', 'error');
      });
      refreshAccessContext().catch(() => {});
      analyticsService
        .getStudyGoals()
        .then((data) => {
          if (data?.target_band && typeof data.target_band === 'string' && data.target_band.trim().length > 0) {
            setTargetBand(data.target_band.trim());
          }
        })
        .catch(() => {});
    }
  }, [user, refreshStreak, refreshAccessContext, showToast]);

  return (
    <header className="sticky top-0 z-30 bg-surface border-b-2 border-line">
      <div className="h-14 w-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="lg:hidden">
            <BrandMark size={30} />
          </span>
          {currentNav && (
            <span className="font-heading text-base font-extrabold text-ink truncate">{currentNav.label}</span>
          )}
          {targetBand && (
            <Badge variant="brand" size="sm" className="hidden sm:inline-flex">
              <Target data-icon="inline-start" />
              <span>CEFR {targetBand}</span>
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant={isPro ? 'accent' : 'outline'} size="md" className="hidden md:inline-flex">
            <Sparkles data-icon="inline-start" />
            <span>
              {isPro
                ? 'AI Không giới hạn'
                : `AI: ${aiCreditsRemaining ?? 5} lượt/ngày`}
            </span>
          </Badge>

          {streak !== null && (
            <div
              title="Chuỗi ngày học"
              className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-accent-soft border border-accent-edge/30 text-xs font-extrabold text-accent-ink tabular-nums"
            >
              <Flame className="size-4 text-accent fill-accent" />
              <span>{streak} ngày</span>
            </div>
          )}

          {onOpenPayment && (
            <Button
              type="button"
              size="xs"
              variant={isPro ? 'accent' : 'brand'}
              onClick={onOpenPayment}
            >
              <Crown data-icon="inline-start" />
              <span className="hidden sm:inline">{isPro ? 'PRO VIP' : 'Nâng cấp PRO'}</span>
            </Button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            title="Hồ sơ học viên"
            aria-label="Hồ sơ học viên"
            className="lg:hidden size-8 rounded-xl flex items-center justify-center text-ink-soft hover:bg-muted"
          >
            <UserRound className="size-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title="Đổi giao diện"
            aria-label="Đổi giao diện"
            className="lg:hidden size-8 rounded-xl flex items-center justify-center text-ink-soft hover:bg-muted"
          >
            {resolvedTheme === 'dark' ? <Sun className="size-4 text-accent" /> : <Moon className="size-4" />}
          </button>

          <button
            type="button"
            onClick={logout}
            title="Đăng xuất"
            aria-label="Đăng xuất"
            className="size-8 rounded-xl flex items-center justify-center text-ink-muted hover:text-danger hover:bg-danger-soft transition-colors"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
