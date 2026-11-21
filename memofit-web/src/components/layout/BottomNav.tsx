import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { navItems } from './navItems';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useGameStore();

  return (
    <nav
      aria-label="Điều hướng chính"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-ground border-t-2 border-line pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-[var(--mf-bottom-nav-h)] max-w-xl mx-auto grid grid-cols-4 gap-1 px-2 items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`h-[54px] flex flex-col items-center justify-center gap-0.5 rounded-2xl border-2 transition-colors ${
                isActive ? 'bg-brand-soft border-brand-line text-brand-ink' : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-6 h-6" strokeWidth={2.25} />
              <span className="text-xs font-bold leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
