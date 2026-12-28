import React, { useEffect, useState } from 'react';
import { Fire, Crown, SignOut, List, Moon, Sun } from '@phosphor-icons/react';
import { useGameStore } from '../../stores/gameStore';
import { useAuthStore } from '../../stores/authStore';
import { analyticsService } from '../../services/analyticsService';
import { useToast } from '../feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { useTheme } from '../theme/ThemeProvider';
import { BrandMark } from '../brand/BrandMark';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Modal } from '../ui/Modal';
import { IconButton } from '../ui/IconButton';
import { NavButton } from '../ui/NavButton';
import { navItems, type NavItem } from './navItems';

interface HeaderProps {
  onOpenPayment?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPayment }) => {
  const {
    streak,
    isPro,
    aiDailyLimit,
    aiCreditsRemaining,
    enabledMenus,
    activeTab,
    setActiveTab,
    refreshStreak,
    refreshAccessContext
  } = useGameStore();
  const { user, logout } = useAuthStore();
  const { showToast } = useToast();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [targetBand, setTargetBand] = useState<string>('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const currentNav = navItems.find((item) => item.id === activeTab);
  const menuItems = navItems.filter((item) => item.group === 'progress' && enabledMenus.includes(item.id));
  const isMenuTabActive = menuItems.some((item) => item.id === activeTab);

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

      const handleFocus = () => {
        refreshAccessContext().catch(() => {});
      };
      window.addEventListener('focus', handleFocus);
      return () => window.removeEventListener('focus', handleFocus);
    }
  }, [user, refreshStreak, refreshAccessContext, showToast]);

  const handleSelectMenuItem = (id: NavItem['id']) => {
    setActiveTab(id);
    setIsMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-surface border-b-2 border-line">
        <div className="h-14 w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="lg:hidden flex">
              <BrandMark size={30} />
            </span>
            {currentNav && (
              <span className="font-heading text-base font-extrabold text-ink truncate">{currentNav.label}</span>
            )}
            {targetBand && (
              <Badge variant="brand" size="sm" className="hidden sm:inline-flex">
                Mục tiêu {targetBand}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {aiCreditsRemaining === null ? (
              <Badge variant="accent" size="md" className="hidden md:inline-flex">
                AI không giới hạn
              </Badge>
            ) : (
              <Badge variant="outline" size="md" className="hidden md:inline-flex tabular-nums">
                Còn {aiCreditsRemaining}{aiDailyLimit !== null ? `/${aiDailyLimit}` : ''} lượt AI hôm nay
              </Badge>
            )}

            {streak !== null && (
              <div
                title="Chuỗi ngày học"
                className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-accent-soft text-xs font-extrabold text-accent-ink tabular-nums"
              >
                <Fire weight="fill" className="size-4 text-accent" />
                <span>{streak} ngày</span>
              </div>
            )}

            {isPro ? (
              <button
                type="button"
                onClick={onOpenPayment}
                title="Tài khoản đã đăng ký gói PRO"
                aria-label="Đã đăng ký PRO"
                data-testid="header-pro-tag"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-accent-soft border border-accent-edge/50 text-xs font-extrabold text-accent-ink hover:opacity-90 transition-opacity"
              >
                <Crown weight="fill" className="size-3.5 text-accent shrink-0" />
                <span className="hidden sm:inline">Đã đăng ký PRO</span>
              </button>
            ) : (
              onOpenPayment && (
                <Button
                  type="button"
                  size="xs"
                  variant="brand"
                  aria-label="Nâng cấp PRO"
                  onClick={onOpenPayment}
                >
                  <Crown data-icon="inline-start" />
                  <span className="hidden sm:inline">Nâng cấp PRO</span>
                </Button>
              )
            )}

            <IconButton
              size="md"
              variant={isMenuTabActive ? 'soft' : 'ghost'}
              label="Mở menu"
              aria-haspopup="dialog"
              className="lg:hidden"
              onClick={() => setIsMenuOpen(true)}
            >
              <List className="size-5" />
            </IconButton>

            <IconButton
              label="Đăng xuất"
              className="hidden lg:inline-flex hover:bg-danger-soft hover:text-danger-ink"
              onClick={() => logout()}
            >
              <SignOut />
            </IconButton>
          </div>
        </div>
      </header>

      <Modal isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} title="Menu" maxWidth="sm">
        <nav aria-label="Ôn tập và tài khoản" className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <NavButton
                key={item.id}
                variant="menu"
                active={isActive}
                onClick={() => handleSelectMenuItem(item.id)}
              >
                <Icon weight={isActive ? 'fill' : 'bold'} />
                <span>{item.label}</span>
              </NavButton>
            );
          })}

          <div className="my-2 border-t-2 border-line" />

          <NavButton variant="menu" onClick={toggleTheme}>
            {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
            <span>{resolvedTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
          </NavButton>

          <NavButton
            variant="menu"
            tone="danger"
            onClick={() => {
              setIsMenuOpen(false);
              logout();
            }}
          >
            <SignOut />
            <span>Đăng xuất</span>
          </NavButton>
        </nav>
      </Modal>
    </>
  );
};
