import {
  BookOpen,
  Headphones,
  FileText,
  Microphone,
  PencilSimpleLine,
  Target,
  Repeat,
  ClipboardText,
  User,
  type Icon
} from '@phosphor-icons/react';
import navigation from '../../content/navigation.json';
import { type ActiveTab } from '../../stores/gameStore';

export interface NavItem {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  group: 'skills' | 'progress';
  icon: Icon;
}

export interface NavGroup {
  id: NavItem['group'];
  label: string;
}

const iconMap: Record<string, Icon> = {
  bookOpen: BookOpen,
  headphones: Headphones,
  fileText: FileText,
  mic: Microphone,
  penLine: PencilSimpleLine,
  target: Target,
  repeat: Repeat,
  clipboardCheck: ClipboardText,
  userRound: User
};

export const navGroups = navigation.groups as NavGroup[];

export const navItems: NavItem[] = navigation.items.map((item) => ({
  id: item.id as ActiveTab,
  label: item.label,
  shortLabel: item.shortLabel,
  group: item.group as NavItem['group'],
  icon: iconMap[item.icon]
}));
