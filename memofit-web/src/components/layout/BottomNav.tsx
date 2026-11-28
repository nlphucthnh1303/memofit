import React from 'react';
import { cn } from 'cn';
import { useGameStore } from '../../stores/gameStore';
import { navItems } from './navItems';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useGameStore();
  const primaryTabs = navItems.filter((item) => item.group === 'skills');

  return (
    <nav
      aria-label="Điều hướng chính"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t-2 border-line pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-[var(--mf-bottom-nav-h)] max-w-xl mx-auto grid grid-cols-5 gap-1 px-1.5 items-center">
        {primaryTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'h-12 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors',
                isActive ? 'bg-brand-soft text-brand-ink font-bold' : 'text-ink-muted hover:text-ink'
              )}
            >
              <Icon className="size-[18px]" strokeWidth={2.1} />
              <span className="text-[11px] font-bold leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
