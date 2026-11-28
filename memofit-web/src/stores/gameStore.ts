import { create } from "zustand";
import { analyticsService } from "../services/analyticsService";
import { toeicService } from "../services/toeicService";

export type ActiveTab =
  | "foundation"
  | "listening"
  | "reading"
  | "speaking"
  | "writing"
  | "adaptive"
  | "srs"
  | "exam"
  | "profile";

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

export const useGameStore = create<GameState>((set) => ({
  streak: null,
  activeTab: "foundation",
  isPro: false,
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
    set({
      isPro: Boolean(ctx.isPro),
      aiCreditsRemaining: ctx.aiCreditsRemaining
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  setPro: (isPro) => set({ isPro }),

  setAiCreditsRemaining: (aiCreditsRemaining) => set({ aiCreditsRemaining }),

  openWritingStudio: (context) =>
    set({
      activeTab: "writing",
      writingContext: context
    }),

  clearWritingContext: () => set({ writingContext: null })
}));
