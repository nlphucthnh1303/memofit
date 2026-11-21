import React, { useState, useEffect } from 'react';
import { Mail, Calendar, Crown, Target, Sparkles } from 'lucide-react';
import {
  analyticsService,
  type UserProfileData,
  type UserStreakInfo,
  type HeatmapDay,
  type StudyGoals
} from '../../services/analyticsService';
import { StreakHeatmap } from './StreakHeatmap';
import { StudyGoalsModal } from './StudyGoalsModal';
import { useAuthStore } from '../../stores/authStore';

interface UserProfileViewProps {
  onOpenPayment?: () => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({ onOpenPayment }) => {
  const { user: authUser } = useAuthStore();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [streakInfo, setStreakInfo] = useState<UserStreakInfo | null>(null);
  const [heatmapDays, setHeatmapDays] = useState<HeatmapDay[]>([]);
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const currentYear = new Date().getFullYear();

  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      const [profileData, streakData, heatmapData] = await Promise.all([
        analyticsService.getUserProfile().catch(() => null),
        analyticsService.getStreak().catch(() => null),
        analyticsService.getHeatmap(currentYear).catch(() => ({ year: currentYear, totalDaysActive: 0, records: [] }))
      ]);

      if (profileData) setProfile(profileData);
      if (streakData) setStreakInfo(streakData);
      if (heatmapData) setHeatmapDays(heatmapData.records || []);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleGoalsUpdated = (newGoals: StudyGoals) => {
    if (profile) {
      setProfile({
        ...profile,
        studyGoals: newGoals
      });
    }
  };

  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center p-12">
        <div className="w-6 h-6 rounded-full border-2 border-slate-900 border-t-transparent animate-spin" />
      </div>
    );
  }

  const username = profile?.username || authUser?.username || 'Learner';
  const email = profile?.email || authUser?.email || '';
  const currentBand = profile?.studyGoals?.target_band || 'B1';
  const isPro = !!profile?.activeSubscription;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 pb-24 px-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center text-xl font-bold">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                {username}
              </h1>
              {isPro && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700/60">
                  <Crown className="w-3 h-3" /> PRO
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {email}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Tham gia {new Date(profile?.createdAt || Date.now()).toLocaleDateString('vi-VN')}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-2.5">
              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Mục tiêu: {currentBand}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {profile?.studyGoals?.daily_target_minutes || 15} phút/ngày
              </span>
              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {profile?.studyGoals?.daily_words_target || 10} từ/ngày
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsGoalsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition shadow-2xs"
          >
            <Target className="w-3.5 h-3.5 text-slate-500" />
            <span>Cài Đặt Mục Tiêu</span>
          </button>

          {onOpenPayment && (
            <button
              onClick={onOpenPayment}
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>{isPro ? 'Quản Lý Thuê Bao' : 'Nâng Cấp PRO'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 min-w-0">
          <StreakHeatmap
            streakInfo={streakInfo}
            records={heatmapDays}
            year={currentYear}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Gói Tài Khoản
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                isPro
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}>
                {isPro ? 'PRO PLAN' : 'FREE TIER'}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
              {isPro
                ? `Hạn dùng đến ngày ${new Date(profile?.activeSubscription?.end_date || '').toLocaleDateString('vi-VN')}`
                : 'Mở khóa toàn bộ kho đề thi TOEIC, video tương tác không giới hạn cùng trợ lý gia sư AI.'}
            </p>

            {onOpenPayment && (
              <button
                onClick={onOpenPayment}
                className="mt-1 w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{isPro ? 'Chi Tiết Gói Đang Dùng' : 'Khám Phá Các Gói PRO'}</span>
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Thông Tin Tài Khoản
            </span>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Trạng thái:</span>
                <span className="font-semibold text-emerald-600">Đang hoạt động</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Vai trò:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{profile?.role || 'Học viên'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Khung tham chiếu:</span>
                <span className="font-semibold text-emerald-600">CEFR Framework</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <StudyGoalsModal
        isOpen={isGoalsModalOpen}
        onClose={() => setIsGoalsModalOpen(false)}
        currentGoals={profile?.studyGoals || null}
        onUpdated={handleGoalsUpdated}
      />
    </div>
  );
};
