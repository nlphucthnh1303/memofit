import { create } from "zustand";
import { analyticsService } from "../services/analyticsService";

export type ActiveTab = "learn" | "exam" | "srs" | "profile";

interface GameState {
  streak: number | null;
  activeTab: ActiveTab;
  isPro: boolean;
  setStreak: (streak: number | null) => void;
  refreshStreak: () => Promise<void>;
  setActiveTab: (tab: ActiveTab) => void;
  setPro: (isPro: boolean) => void;
}

export const useGameStore = create<GameState>((set) => ({
  streak: null,
  activeTab: "learn",
  isPro: false,

  setStreak: (streak: number | null) => set({ streak }),

  refreshStreak: async () => {
    const data = await analyticsService.getStreak();
    if (data && typeof data.currentStreak === "number") {
      set({ streak: data.currentStreak });
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  setPro: (isPro) => set({ isPro })
}));
