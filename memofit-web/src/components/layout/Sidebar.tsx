import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from 'cn';
import { useGameStore } from '../../stores/gameStore';
import { useTheme } from '../theme/ThemeProvider';
import { BrandWordmark } from '../brand/BrandMark';
import { navItems, type NavItem } from './navItems';

const renderNavButton = (item: NavItem, activeTab: string, onSelect: (id: NavItem['id']) => void) => {
  const Icon = item.icon;
  const isActive = activeTab === item.id;
  return (
    <button
      key={item.id}
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 h-11 px-3.5 rounded-xl text-sm text-left transition-all border-2',
        isActive
          ? 'bg-brand-soft border-brand-line text-brand-ink font-heading font-extrabold'
          : 'border-transparent text-ink-soft hover:bg-muted hover:text-ink font-semibold'
      )}
    >
      <Icon className={cn('size-5 shrink-0', isActive ? 'text-brand' : 'text-ink-muted')} strokeWidth={2.2} />
      <span className="truncate">{item.label}</span>
    </button>
  );
};

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useGameStore();
  const { resolvedTheme, toggleTheme } = useTheme();

  const skillItems = navItems.filter((item) => item.group === 'skills');
  const progressItems = navItems.filter((item) => item.group === 'progress');

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col justify-between bg-surface border-r-2 border-line px-3.5 py-5">
      <div className="flex flex-col gap-6 overflow-y-auto no-scrollbar">
        <div className="px-2">
          <BrandWordmark size={38} subtitle="TOEIC 4 Kỹ Năng" />
        </div>

        <nav aria-label="Điều hướng chính" className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <span className="px-3 pb-1 text-[11px] font-heading font-extrabold uppercase tracking-wider text-ink-muted">
              5 Trụ cột học tập
            </span>
            {skillItems.map((item) => renderNavButton(item, activeTab, setActiveTab))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="px-3 pb-1 text-[11px] font-heading font-extrabold uppercase tracking-wider text-ink-muted">
              Ôn tập & Đánh giá
            </span>
            {progressItems.map((item) => renderNavButton(item, activeTab, setActiveTab))}
          </div>
        </nav>
      </div>

      <div className="pt-3 border-t-2 border-line">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Chuyển đổi giao diện"
          className="w-full flex items-center gap-3 h-10 px-3.5 rounded-xl text-sm font-bold text-ink-soft hover:bg-muted hover:text-ink transition-colors"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="size-4 text-accent" strokeWidth={2.2} />
          ) : (
            <Moon className="size-4 text-ink-muted" strokeWidth={2.2} />
          )}
          <span>{resolvedTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
        </button>
      </div>
    </aside>
  );
};
