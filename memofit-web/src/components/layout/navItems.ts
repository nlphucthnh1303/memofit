import {
  BookOpen,
  Headphones,
  FileText,
  Mic,
  PenLine,
  Sparkles,
  Repeat,
  ClipboardCheck,
  UserRound,
  type LucideIcon
} from 'lucide-react';
import { type ActiveTab } from '../../stores/gameStore';

export interface NavItem {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  group: 'skills' | 'progress';
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { id: 'foundation', label: 'Nền tảng TOEIC', shortLabel: 'Nền tảng', group: 'skills', icon: BookOpen },
  { id: 'listening', label: 'Listening (P1–4)', shortLabel: 'Nghe', group: 'skills', icon: Headphones },
  { id: 'reading', label: 'Reading (P5–7)', shortLabel: 'Đọc', group: 'skills', icon: FileText },
  { id: 'speaking', label: 'Speaking (P1–5)', shortLabel: 'Nói', group: 'skills', icon: Mic },
  { id: 'writing', label: 'Writing (P1–3)', shortLabel: 'Viết', group: 'skills', icon: PenLine },
  { id: 'adaptive', label: 'Mục tiêu & Lỗi sai', shortLabel: 'Lỗi sai', group: 'progress', icon: Sparkles },
  { id: 'srs', label: 'Ôn tập SM-2', shortLabel: 'Ôn SM-2', group: 'progress', icon: Repeat },
  { id: 'exam', label: 'Thi thử TOEIC', shortLabel: 'Thi thử', group: 'progress', icon: ClipboardCheck },
  { id: 'profile', label: 'Hồ sơ học viên', shortLabel: 'Hồ sơ', group: 'progress', icon: UserRound }
];
