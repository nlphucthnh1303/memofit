import React from 'react';
import { BookOpen, Award, Moon, Sun, RotateCw, User } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';
import { useTheme } from '../theme/ThemeProvider';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useGameStore();
  const { resolvedTheme, toggleTheme } = useTheme();

  const navItems = [
    { id: 'learn', label: 'Bản đồ bài học', icon: BookOpen },
    { id: 'srs', label: 'Ôn tập SM-2', icon: RotateCw },
    { id: 'exam', label: 'Khảo thí TOEIC', icon: Award },
    { id: 'profile', label: 'Hồ sơ học viên', icon: User }
  ] as const;

  return (
    <aside className="hidden sm:flex fixed top-0 left-0 bottom-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 p-4 flex-col justify-between transition-colors">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm tracking-tighter">
            M
          </div>
          <div>
            <span className="font-extrabold text-base text-slate-900 dark:text-white tracking-tight block">
              MEMOFIT
            </span>
            <span className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              TOEIC Mastery
            </span>
          </div>
        </div>

        <nav className="flex flex-col gap-1 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all text-left w-full ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-emerald-400 dark:text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-2">
        <span className="text-[11px] text-slate-400 font-medium">Chế độ giao diện</span>
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Chuyển đổi giao diện"
        >
          {resolvedTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
