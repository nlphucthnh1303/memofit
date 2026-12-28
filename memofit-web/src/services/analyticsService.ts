import { apiClient } from './apiClient';

export interface UserStreakInfo {
  userId: number;
  username: string;
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  totalWords: number;
  totalMinutes: number;
}

export interface HeatmapDay {
  date: string;
  count: number;
  wordsCount: number;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface HeatmapData {
  year: number;
  totalDaysActive: number;
  records: HeatmapDay[];
}

export interface StudyGoals {
  id?: number;
  userId?: number;
  daily_target_minutes: number;
  daily_words_target: number;
  target_band: string;
}

export interface UserProfileData {
  id: number;
  username: string;
  email: string;
  phoneNumber?: string;
  avatarUrl?: string;
  role: string;
  status: string;
  currentStreak: number;
  longestStreak: number;
  createdAt: string;
  studyGoals?: StudyGoals;
  activeSubscription?: {
    id: number;
    start_date: string;
    end_date: string;
    status: string;
    plan?: {
      id: number;
      name: string;
      tier: string;
    };
  };
}

export const analyticsService = {
  getStreak: async (): Promise<UserStreakInfo> => {
    const res: any = await apiClient.get('/analytics/streak');
    return res.data;
  },

  getHeatmap: async (year?: number): Promise<HeatmapData> => {
    const res: any = await apiClient.get('/analytics/heatmap', { params: { year } });
    return res.data;
  },

  recordDailyActivity: async (data: { wordsLearned?: number; studyTimeSeconds?: number }) => {
    const res: any = await apiClient.post('/analytics/record', data);
    return res.data;
  },

  getUserProfile: async (): Promise<UserProfileData> => {
    const res: any = await apiClient.get('/users/me');
    return res.data;
  },

  updateUserProfile: async (data: { username?: string; phoneNumber?: string; avatarUrl?: string }) => {
    const res: any = await apiClient.put('/users/me', data);
    return res.data;
  },

  getStudyGoals: async (): Promise<StudyGoals> => {
    const res: any = await apiClient.get('/users/me/study-goals');
    return res.data;
  },

  updateStudyGoals: async (data: {
    dailyTargetMinutes?: number;
    dailyWordsTarget?: number;
    targetBand?: string;
    skillTrack?: 'TWO_SKILLS' | 'FOUR_SKILLS';
  }) => {
    const res: any = await apiClient.put('/users/me/study-goals', data);
    return res.data;
  }
};
