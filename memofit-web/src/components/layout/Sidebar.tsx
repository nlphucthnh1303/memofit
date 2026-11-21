import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';
import { useTheme } from '../theme/ThemeProvider';
import { BrandWordmark } from '../brand/BrandMark';
import { navItems } from './navItems';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useGameStore();
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col justify-between bg-ground border-r-2 border-line px-4 py-6">
      <div className="flex flex-col gap-8">
        <div className="px-3">
          <BrandWordmark subtitle="Từ vựng chuẩn CEFR" />
        </div>

        <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3.5 h-12 px-4 rounded-2xl border-2 text-[15px] font-bold text-left transition-colors ${
                  isActive
                    ? 'bg-brand-soft border-brand-line text-brand-ink'
                    : 'border-transparent text-ink-soft hover:bg-sunken hover:text-ink'
                }`}
              >
                <Icon className="w-[22px] h-[22px] shrink-0" strokeWidth={2.25} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Chuyển đổi giao diện"
        className="flex items-center gap-3.5 h-12 px-4 rounded-2xl border-2 border-transparent text-[15px] font-bold text-ink-soft hover:bg-sunken hover:text-ink transition-colors"
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="w-[22px] h-[22px] text-accent" strokeWidth={2.25} />
        ) : (
          <Moon className="w-[22px] h-[22px]" strokeWidth={2.25} />
        )}
        <span>{resolvedTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
      </button>
    </aside>
  );
};
