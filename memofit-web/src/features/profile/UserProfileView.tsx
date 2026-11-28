import React, { useState, useEffect } from 'react';
import { Mail, CalendarDays, Crown, Target, Flame, Trophy, CalendarCheck, BookOpen } from 'lucide-react';
import {
  analyticsService,
  type UserProfileData,
  type UserStreakInfo,
  type HeatmapDay,
  type StudyGoals
} from '../../services/analyticsService';
import { type ApiError } from '../../services/apiClient';
import { StreakHeatmap } from './StreakHeatmap';
import { StudyGoalsModal } from './StudyGoalsModal';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';

interface UserProfileViewProps {
  onOpenPayment?: () => void;
}

interface StatTileProps {
  label: string;
  value: number | null;
  unit: string;
  icon: React.ReactNode;
  testId?: string;
}

const StatTile: React.FC<StatTileProps> = ({ label, value, unit, icon, testId }) => (
  <div data-testid={testId} className="p-4 flex items-start justify-between gap-3 min-w-0">
    <div className="min-w-0">
      <div className="text-xs font-medium text-ink-muted whitespace-nowrap">{label}</div>
      <div className="mt-1.5 text-2xl leading-none font-semibold text-ink tabular-nums">
        {value !== null ? value : '—'}
        {value !== null && <span className="ml-1 text-xs font-normal text-ink-muted">{unit}</span>}
      </div>
    </div>
    <span className="shrink-0 mt-0.5 text-ink-muted">{icon}</span>
  </div>
);

const roleLabels: Record<string, string> = { LEARNER: 'Học viên', USER: 'Học viên', STUDENT: 'Học viên' };
const statusLabels: Record<string, string> = { ACTIVE: 'Đang hoạt động', INACTIVE: 'Tạm ngưng', BANNED: 'Bị khóa' };

export const UserProfileView: React.FC<UserProfileViewProps> = ({ onOpenPayment }) => {
  const { user: authUser } = useAuthStore();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [streakInfo, setStreakInfo] = useState<UserStreakInfo | null>(null);
  const [heatmapDays, setHeatmapDays] = useState<HeatmapDay[]>([]);
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);

  const currentYear = new Date().getFullYear();

  const loadProfileData = async () => {
    setIsLoading(true);
    const [profileResult, streakResult, heatmapResult] = await Promise.allSettled([
      analyticsService.getUserProfile(),
      analyticsService.getStreak(),
      analyticsService.getHeatmap(currentYear)
    ]);

    const errors: string[] = [];
    if (profileResult.status === 'fulfilled') {
      setProfile(profileResult.value);
    } else {
      errors.push((profileResult.reason as ApiError)?.message || 'Không thể tải hồ sơ');
    }
    if (streakResult.status === 'fulfilled') {
      setStreakInfo(streakResult.value);
    } else {
      errors.push((streakResult.reason as ApiError)?.message || 'Không thể tải chuỗi ngày học');
    }
    if (heatmapResult.status === 'fulfilled') {
      setHeatmapDays(heatmapResult.value?.records || []);
    } else {
      errors.push((heatmapResult.reason as ApiError)?.message || 'Không thể tải biểu đồ nhiệt');
    }
    setLoadErrors(errors);
    setIsLoading(false);
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleGoalsUpdated = (newGoals: StudyGoals) => {
    if (profile) {
      setProfile({ ...profile, studyGoals: newGoals });
    }
  };

  if (isLoading) {
    return (
      <div className="w-full flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
        <Skeleton className="h-52 w-full" />
      </div>
    );
  }

  const username = profile?.username || authUser?.username || '';
  const email = profile?.email || authUser?.email || '';
  const goals = profile?.studyGoals;
  const isPro = !!profile?.activeSubscription;
  const roleText = profile?.role ? roleLabels[profile.role.toUpperCase()] || profile.role : '—';
  const statusText = profile?.status ? statusLabels[profile.status.toUpperCase()] || profile.status : '—';

  return (
    <div className="w-full flex flex-col gap-6">
      {loadErrors.length > 0 && (
        <ErrorAlert title="Một phần hồ sơ chưa tải được" message={loadErrors.join(' · ')} onRetry={loadProfileData} />
      )}

      <section className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-line">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-brand-soft border border-brand-line text-brand-ink flex items-center justify-center text-2xl font-semibold">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold tracking-tight text-ink truncate">{username}</h1>
              {isPro && (
                <Badge variant="accent">
                  <Crown className="w-3.5 h-3.5" strokeWidth={2} /> PRO
                </Badge>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
              {email && (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span className="truncate">{email}</span>
                </span>
              )}
              {profile?.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  Tham gia {new Date(profile.createdAt).toLocaleDateString('vi-VN')}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {goals ? (
                <>
                  <Badge variant="brand">Mục tiêu {goals.target_band}</Badge>
                  <Badge variant="neutral">{goals.daily_target_minutes} phút/ngày</Badge>
                  <Badge variant="neutral">{goals.daily_words_target} từ/ngày</Badge>
                </>
              ) : (
                <Badge variant="neutral">Chưa đặt mục tiêu học tập</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={() => setIsGoalsModalOpen(true)}>
            <Target className="w-4 h-4" strokeWidth={2} />
            <span>Cài đặt mục tiêu</span>
          </Button>
          {onOpenPayment && (
            <Button variant="primary" size="sm" onClick={onOpenPayment}>
              <Crown className="w-4 h-4" strokeWidth={2} />
              <span>{isPro ? 'Quản lý thuê bao' : 'Nâng cấp PRO'}</span>
            </Button>
          )}
        </div>
      </section>

      <section aria-labelledby="stats-title" className="flex flex-col gap-3">
        <h2 id="stats-title" className="text-sm font-semibold text-ink">Thống kê học tập</h2>
        <div className="rounded-xl border border-line bg-surface grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-line overflow-hidden">
          <StatTile
            testId="stat-current-streak"
            label="Chuỗi hiện tại"
            value={streakInfo ? streakInfo.currentStreak : null}
            unit="ngày"
            icon={<Flame className="w-4 h-4 text-accent" strokeWidth={2} />}
          />
          <StatTile
            label="Kỷ lục chuỗi"
            value={streakInfo ? streakInfo.longestStreak : null}
            unit="ngày"
            icon={<Trophy className="w-4 h-4 text-accent" strokeWidth={2} />}
          />
          <StatTile
            label="Ngày đã học"
            value={streakInfo ? streakInfo.totalActiveDays : null}
            unit="ngày"
            icon={<CalendarCheck className="w-4 h-4 text-brand" strokeWidth={2} />}
          />
          <StatTile
            label="Từ vựng đã nạp"
            value={streakInfo ? streakInfo.totalWords : null}
            unit="từ"
            icon={<BookOpen className="w-4 h-4 text-brand" strokeWidth={2} />}
          />
        </div>
      </section>

      <StreakHeatmap records={heatmapDays} year={currentYear} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section aria-labelledby="plan-title" className="rounded-xl border border-line bg-surface p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="plan-title" className="text-base font-semibold text-ink">Gói tài khoản</h2>
            <Badge variant={isPro ? 'accent' : 'neutral'}>{isPro ? 'PRO' : 'Miễn phí'}</Badge>
          </div>
          <p className="text-sm text-ink-soft leading-relaxed">
            {isPro && profile?.activeSubscription?.end_date
              ? `Hạn dùng đến ngày ${new Date(profile.activeSubscription.end_date).toLocaleDateString('vi-VN')}`
              : 'Nâng cấp để mở khóa toàn bộ bài kiểm tra và trợ lý chấm bài AI không giới hạn.'}
          </p>
          {onOpenPayment && (
            <Button variant="secondary" size="sm" className="self-start mt-1" onClick={onOpenPayment}>
              {isPro ? 'Chi tiết gói đang dùng' : 'Xem các gói PRO'}
            </Button>
          )}
        </section>

        <section aria-labelledby="account-title" className="rounded-xl border border-line bg-surface p-5 flex flex-col gap-3">
          <h2 id="account-title" className="text-base font-semibold text-ink">Thông tin tài khoản</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Trạng thái</dt>
              <dd className="font-medium text-ink">{statusText}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Vai trò</dt>
              <dd className="font-medium text-ink">{roleText}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Khung tham chiếu</dt>
              <dd className="font-medium text-brand-ink">CEFR</dd>
            </div>
          </dl>
        </section>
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
