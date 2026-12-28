import React from 'react';
import { Crown, Moon, Sun } from '@phosphor-icons/react';
import { useGameStore } from '../../stores/gameStore';
import { useAuthStore } from '../../stores/authStore';
import { useTheme } from '../theme/ThemeProvider';
import { BrandWordmark } from '../brand/BrandMark';
import { navGroups, navItems, type NavItem } from './navItems';
import { Badge } from '../ui/badge';
import { NavButton } from '../ui/NavButton';

const renderNavButton = (item: NavItem, activeTab: string, onSelect: (id: NavItem['id']) => void) => {
  const Icon = item.icon;
  const isActive = activeTab === item.id;
  return (
    <NavButton key={item.id} variant="sidebar" active={isActive} onClick={() => onSelect(item.id)}>
      <Icon weight={isActive ? 'fill' : 'bold'} />
      <span className="truncate">{item.label}</span>
    </NavButton>
  );
};

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, enabledMenus, isPro } = useGameStore();
  const { user } = useAuthStore();
  const { resolvedTheme, toggleTheme } = useTheme();
  const displayName = user?.username || user?.email || 'Học viên';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col justify-between bg-surface border-r-2 border-line px-3.5 py-5">
      <div className="flex flex-col gap-6 overflow-y-auto no-scrollbar">
        <div className="px-2">
          <BrandWordmark size={36} subtitle="Luyện thi TOEIC 4 kỹ năng" />
        </div>

        <nav aria-label="Điều hướng chính" className="flex flex-col gap-6">
          {navGroups.map((group) => {
            const visibleItems = navItems.filter(
              (item) => item.group === group.id && enabledMenus.includes(item.id)
            );
            if (visibleItems.length === 0) {
              return null;
            }
            return (
              <div key={group.id} className="flex flex-col gap-1">
                <span className="px-3.5 pb-1 text-xs font-bold text-ink-muted">{group.label}</span>
                {visibleItems.map((item) => renderNavButton(item, activeTab, setActiveTab))}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="pt-3 border-t-2 border-line flex flex-col gap-2">
        {user && (
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="w-full rounded-xl border border-line bg-sunken/50 hover:bg-sunken px-2.5 py-2 flex items-center gap-2.5 text-left transition-colors"
            data-testid="sidebar-account-card"
          >
            <div className="size-8 rounded-lg bg-brand-soft border border-brand-line text-brand-ink flex items-center justify-center font-heading text-xs font-extrabold shrink-0">
              {avatarInitial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-xs font-bold text-ink truncate">{displayName}</span>
                <Badge
                  variant={isPro ? 'accent' : 'neutral'}
                  size="sm"
                  data-testid="sidebar-plan-tag"
                  className="shrink-0"
                >
                  {isPro ? (
                    <>
                      <Crown weight="fill" />
                      <span>PRO</span>
                    </>
                  ) : (
                    <span>Miễn phí</span>
                  )}
                </Badge>
              </div>
              {user.email && (
                <p className="text-[11px] text-ink-muted truncate m-0 mt-0.5">{user.email}</p>
              )}
            </div>
          </button>
        )}

        <NavButton variant="quiet" onClick={toggleTheme}>
          {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
          <span>{resolvedTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
        </NavButton>
      </div>
    </aside>
  );
};
