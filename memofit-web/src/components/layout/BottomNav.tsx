import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { navItems } from './navItems';
import { NavButton } from '../ui/NavButton';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, enabledMenus } = useGameStore();
  const visibleTabs = navItems.filter((item) => enabledMenus.includes(item.id));

  if (visibleTabs.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Điều hướng chính"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t-2 border-line pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-[var(--mf-bottom-nav-h)] max-w-4xl mx-auto flex items-center justify-start md:justify-around overflow-x-auto no-scrollbar gap-1 px-2">
        {visibleTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <NavButton
              key={item.id}
              variant="bottom"
              active={isActive}
              onClick={() => setActiveTab(item.id)}
              className="min-w-[66px] shrink-0"
            >
              <Icon weight={isActive ? 'fill' : 'bold'} />
              <span>{item.shortLabel}</span>
            </NavButton>
          );
        })}
      </div>
    </nav>
  );
};
