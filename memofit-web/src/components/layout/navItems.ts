import { Map, Repeat, ClipboardCheck, UserRound, type LucideIcon } from 'lucide-react';
import { type ActiveTab } from '../../stores/gameStore';

export interface NavItem {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { id: 'learn', label: 'Bản đồ bài học', shortLabel: 'Học', icon: Map },
  { id: 'srs', label: 'Ôn tập SM-2', shortLabel: 'Ôn tập', icon: Repeat },
  { id: 'exam', label: 'Kiểm tra CEFR', shortLabel: 'Kiểm tra', icon: ClipboardCheck },
  { id: 'profile', label: 'Hồ sơ học viên', shortLabel: 'Hồ sơ', icon: UserRound }
];
