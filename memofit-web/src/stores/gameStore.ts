import { create } from "zustand";
import { analyticsService } from "../services/analyticsService";
import { toeicService } from "../services/toeicService";

export type ActiveTab =
  | "dashboard"
  | "foundation"
  | "listening"
  | "reading"
  | "speaking"
  | "writing"
  | "adaptive"
  | "srs"
  | "notebook"
  | "profile";

const DEFAULT_ENABLED_MENUS: ActiveTab[] = [
  "dashboard",
  "foundation",
  "listening",
  "reading",
  "speaking",
  "writing",
  "adaptive",
  "srs",
  "notebook",
  "profile"
];

export interface WritingLaunchContext {
  promptId?: number;
  collectionId?: number;
  stageId?: number;
  title?: string;
  level?: string;
  toeicPart?: string;
  targetKeywords?: string[];
}

interface GameState {
  streak: number | null;
  activeTab: ActiveTab;
  isPro: boolean;
  planCode: string;
  enabledMenus: ActiveTab[];
  aiDailyLimit: number | null;
  aiCreditsRemaining: number | null;
  writingContext: WritingLaunchContext | null;
  setStreak: (streak: number | null) => void;
  refreshStreak: () => Promise<void>;
  refreshAccessContext: () => Promise<void>;
  setActiveTab: (tab: ActiveTab) => void;
  setPro: (isPro: boolean) => void;
  setAiCreditsRemaining: (credits: number | null) => void;
  openWritingStudio: (context: WritingLaunchContext | null) => void;
  clearWritingContext: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  streak: null,
  activeTab: "dashboard",
  isPro: false,
  planCode: "FREE",
  enabledMenus: DEFAULT_ENABLED_MENUS,
  aiDailyLimit: 5,
  aiCreditsRemaining: null,
  writingContext: null,

  setStreak: (streak: number | null) => set({ streak }),

  refreshStreak: async () => {
    const data = await analyticsService.getStreak();
    if (data && typeof data.currentStreak === "number") {
      set({ streak: data.currentStreak });
    }
  },

  refreshAccessContext: async () => {
    const ctx = await toeicService.getAccessContext();
    const allowedSet = new Set<string>(DEFAULT_ENABLED_MENUS);
    const menus = Array.isArray(ctx.enabledMenus)
      ? ctx.enabledMenus.filter((m): m is ActiveTab => allowedSet.has(m))
      : DEFAULT_ENABLED_MENUS;
    const current = get().activeTab;
    const nextTab = menus.includes(current) ? current : (menus[0] || "profile");
    set({
      isPro: Boolean(ctx.isPro),
      planCode: ctx.planCode || "FREE",
      enabledMenus: menus,
      aiDailyLimit: ctx.aiDailyLimit !== undefined ? ctx.aiDailyLimit : ctx.dailyLimit,
      aiCreditsRemaining: ctx.aiCreditsRemaining,
      activeTab: nextTab
    });
  },

  setActiveTab: (tab) => {
    if (!get().enabledMenus.includes(tab)) {
      return;
    }
    set({ activeTab: tab });
  },

  setPro: (isPro) => set({ isPro }),

  setAiCreditsRemaining: (aiCreditsRemaining) => set({ aiCreditsRemaining }),

  openWritingStudio: (context) => {
    if (!get().enabledMenus.includes("writing")) {
      return;
    }
    set({
      activeTab: "writing",
      writingContext: context
    });
  },

  clearWritingContext: () => set({ writingContext: null })
}));
