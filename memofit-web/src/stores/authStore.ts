import { create } from 'zustand';
import { authService } from '../services/authService';

export interface UserProfile {
  id: number | string;
  username: string;
  email: string;
  role: string;
  avatar_url?: string;
  current_streak?: number;
}

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  setAuth: (user: UserProfile, accessToken: string, refreshToken: string) => void;
  setOnboarded: (status: boolean) => void;
  logout: (revokeOnServer?: boolean) => void;
}

const STORAGE_KEY = 'memofit-web-auth';

const loadSavedAuth = (): { user: UserProfile | null; accessToken: string | null; refreshToken: string | null } => {
  if (typeof window === 'undefined') return { user: null, accessToken: null, refreshToken: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    return { user: null, accessToken: null, refreshToken: null };
  }
  return { user: null, accessToken: null, refreshToken: null };
};

const saved = loadSavedAuth();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: saved.user,
  accessToken: saved.accessToken,
  refreshToken: saved.refreshToken,
  isAuthenticated: !!saved.accessToken,
  isOnboarded: true,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, accessToken, refreshToken }));
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },

  setOnboarded: (isOnboarded) => set({ isOnboarded }),

  logout: (revokeOnServer = true) => {
    const token = get().accessToken;
    if (revokeOnServer && token) {
      authService.logout().catch(() => undefined);
    }
    localStorage.removeItem(STORAGE_KEY);
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  }
}));
