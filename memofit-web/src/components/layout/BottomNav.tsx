import React from 'react';
import { BookOpen, Award, RotateCw, User } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useGameStore();

  const navItems = [
    { id: 'learn', label: 'Học', icon: BookOpen },
    { id: 'srs', label: 'Ôn tập', icon: RotateCw },
    { id: 'exam', label: 'Thi', icon: Award },
    { id: 'profile', label: 'Hồ sơ', icon: User }
  ] as const;

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#0a2533] border-t border-[#e1e5e8] dark:border-[#1c3b4a] px-2 py-1.5 flex justify-around items-center backdrop-blur-md bg-opacity-95 dark:bg-opacity-95">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 ${
              isActive
                ? 'text-[#00ed64] dark:text-[#00ed64] font-semibold'
                : 'text-[#7c8c9a] dark:text-[#5c6c7a] hover:text-[#001e2b] dark:hover:text-[#f9fbfa]'
            }`}
          >
            <Icon className={`w-5 h-5 transition-transform duration-150 ${isActive ? 'scale-110' : ''}`} />
            <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
