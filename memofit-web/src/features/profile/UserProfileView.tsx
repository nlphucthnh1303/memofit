import React, { useState, useEffect } from 'react';
import { EnvelopeSimple, CalendarDots, Crown, Target, Ticket } from '@phosphor-icons/react';
import {
  analyticsService,
  type UserProfileData,
  type StudyGoals
} from '../../services/analyticsService';
import { toeicService, type AccessContext } from '../../services/toeicService';
import { subscriptionService } from '../../services/subscriptionService';
import { type ApiError } from '../../services/apiClient';
import { StudyGoalsModal } from './StudyGoalsModal';
import { useAuthStore } from '../../stores/authStore';
import { useGameStore } from '../../stores/gameStore';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';

interface UserProfileViewProps {
  onOpenPayment?: () => void;
}

const roleLabels: Record<string, string> = {
  LEARNER: 'Học viên',
  USER: 'Học viên',
  PRO_USER: 'Học viên PRO',
  STUDENT: 'Học viên'
};

const statusLabels: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Tạm ngưng',
  BANNED: 'Bị khóa'
};

const menuLabels: Record<string, string> = {
  dashboard: 'Tổng quan',
  foundation: 'Nền tảng',
  srs: 'Ôn tập SRS',
  notebook: 'Sổ tay từ vựng',
  listening: 'Luyện nghe',
  reading: 'Luyện đọc',
  speaking: 'Luyện nói AI',
  writing: 'Luyện viết AI',
  exam: 'Thi thử TOEIC',
  adaptive: 'Lộ trình lỗi sai'
};

export const UserProfileView: React.FC<UserProfileViewProps> = ({ onOpenPayment }) => {
  const { user: authUser } = useAuthStore();
  const refreshAccessContext = useGameStore((state) => state.refreshAccessContext);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [accessContext, setAccessContext] = useState<AccessContext | null>(null);
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [activationCode, setActivationCode] = useState('');
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const loadProfileData = async () => {
    setIsLoading(true);
    const [profileResult, contextResult] = await Promise.allSettled([
      analyticsService.getUserProfile(),
      toeicService.getAccessContext()
    ]);

    const errors: string[] = [];
    if (profileResult.status === 'fulfilled') {
      setProfile(profileResult.value);
    } else {
      errors.push((profileResult.reason as ApiError)?.message || 'Không thể tải hồ sơ');
    }
    if (contextResult.status === 'fulfilled') {
      setAccessContext(contextResult.value);
    } else {
      errors.push((contextResult.reason as ApiError)?.message || 'Không thể tải quyền truy cập gói');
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

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = activationCode.trim();
    if (!trimmed) return;
    setIsRedeeming(true);
    setRedeemError(null);
    setRedeemSuccess(null);
    try {
      await subscriptionService.redeemActivationCode(trimmed);
      setActivationCode('');
      setRedeemSuccess('Kích hoạt mã thành công');
      await Promise.all([loadProfileData(), refreshAccessContext()]);
    } catch (err) {
      setRedeemError((err as ApiError)?.message || 'Mã kích hoạt không hợp lệ hoặc đã hết hạn');
    } finally {
      setIsRedeeming(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      </div>
    );
  }

  const username = profile?.username || authUser?.username || '';
  const email = profile?.email || authUser?.email || '';
  const goals = profile?.studyGoals;
  const isPro = Boolean(accessContext?.isPro ?? profile?.activeSubscription);
  const roleText = profile?.role ? roleLabels[profile.role.toUpperCase()] || profile.role : '—';
  const statusText = profile?.status ? statusLabels[profile.status.toUpperCase()] || profile.status : '—';
  const dailyLimit = accessContext?.dailyLimit ?? accessContext?.aiDailyLimit ?? null;
  const remainingAi = accessContext?.aiCreditsRemaining ?? null;
  const enabledMenus = accessContext?.enabledMenus || [];

  return (
    <div className="w-full flex flex-col gap-8">
      {loadErrors.length > 0 && (
        <ErrorAlert title="Một phần hồ sơ chưa tải được" message={loadErrors.join(' · ')} onRetry={loadProfileData} />
      )}

      <section className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b-2 border-line">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-brand-soft border-2 border-brand-line text-brand-ink flex items-center justify-center font-heading text-2xl font-extrabold">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink truncate">{username}</h1>
              {isPro ? (
                <Badge variant="accent">
                  <Crown weight="fill" className="w-3.5 h-3.5" /> Đã đăng ký PRO
                </Badge>
              ) : (
                <Badge variant="neutral">Tài khoản Miễn phí</Badge>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
              {email && (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <EnvelopeSimple className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{email}</span>
                </span>
              )}
              {profile?.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDots className="w-3.5 h-3.5 shrink-0" />
                  Tham gia {new Date(profile.createdAt).toLocaleDateString('vi-VN')}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section aria-labelledby="goals-title" className="rounded-2xl border-2 border-line bg-surface p-5 flex flex-col gap-3 min-w-0">
          <h2 id="goals-title" className="text-base font-extrabold text-ink">Mục tiêu học tập</h2>
          {goals ? (
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-soft">Trình độ mục tiêu</dt>
                <dd className="font-heading font-extrabold text-ink">{goals.target_band}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-soft">Thời gian mỗi ngày</dt>
                <dd className="font-semibold text-ink tabular-nums">{goals.daily_target_minutes} phút</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-soft">Từ mới mỗi ngày</dt>
                <dd className="font-semibold text-ink tabular-nums">{goals.daily_words_target} từ</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-ink-soft">Bạn chưa đặt mục tiêu học tập.</p>
          )}
          <Button variant="secondary" size="sm" className="self-start mt-1" onClick={() => setIsGoalsModalOpen(true)}>
            <Target data-icon="inline-start" />
            <span>{goals ? 'Đổi mục tiêu' : 'Đặt mục tiêu'}</span>
          </Button>
        </section>

        <section aria-labelledby="account-title" className="rounded-2xl border-2 border-line bg-surface p-5 flex flex-col gap-3">
          <h2 id="account-title" className="text-base font-extrabold text-ink">Thông tin tài khoản</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Trạng thái</dt>
              <dd className="font-medium text-ink">{statusText}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Vai trò</dt>
              <dd className="font-medium text-ink">{roleText}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section aria-labelledby="plan-title" className="rounded-2xl border-2 border-line bg-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 id="plan-title" className="text-base font-extrabold text-ink">Gói tài khoản & Hạn mức AI</h2>
          <Badge variant={isPro ? 'accent' : 'neutral'}>
            {profile?.activeSubscription?.plan?.name || accessContext?.planCode || (isPro ? 'PRO' : 'Miễn phí')}
          </Badge>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-line p-3">
            <dt className="text-xs text-ink-soft">Thời hạn gói</dt>
            <dd className="mt-1 font-semibold text-ink">
              {isPro && profile?.activeSubscription?.end_date
                ? `Đến ngày ${new Date(profile.activeSubscription.end_date).toLocaleDateString('vi-VN')}`
                : isPro
                ? 'Đang kích hoạt'
                : 'Gói cơ bản miễn phí'}
            </dd>
          </div>
          <div className="rounded-xl border border-line p-3">
            <dt className="text-xs text-ink-soft">Hạn mức chấm AI mỗi ngày</dt>
            <dd className="mt-1 font-semibold text-ink tabular-nums">
              {dailyLimit === null
                ? 'Không giới hạn theo ngày'
                : `Còn ${remainingAi ?? 0} / ${dailyLimit} lượt hôm nay`}
            </dd>
          </div>
        </dl>

        {enabledMenus.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-ink-soft">Tính năng đang được mở</span>
            <div className="flex flex-wrap gap-2">
              {enabledMenus.map((menuKey) => (
                <Badge key={menuKey} variant="neutral">
                  {menuLabels[menuKey] || menuKey}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <form onSubmit={handleRedeemCode} className="flex flex-col gap-1.5 flex-1 max-w-md">
            <label htmlFor="activation-code-input" className="text-xs font-bold text-ink-soft">
              Nhập mã kích hoạt gói
            </label>
            <div className="flex items-center gap-2">
              <input
                id="activation-code-input"
                type="text"
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value)}
                placeholder="VD: MF-XXXX"
                className="flex-1 h-9 px-3 rounded-xl border-2 border-line bg-surface text-sm text-ink focus:outline-none focus:border-brand"
              />
              <Button type="submit" size="sm" variant="secondary" disabled={isRedeeming || !activationCode.trim()}>
                <Ticket data-icon="inline-start" />
                <span>{isRedeeming ? 'Đang kích hoạt...' : 'Áp dụng'}</span>
              </Button>
            </div>
            {redeemError && <p className="text-xs text-red-600">{redeemError}</p>}
            {redeemSuccess && <p className="text-xs text-emerald-600">{redeemSuccess}</p>}
          </form>

          {onOpenPayment && (
            <Button variant="primary" size="sm" onClick={onOpenPayment}>
              {isPro ? 'Xem gói đang dùng' : 'Nâng cấp PRO'}
            </Button>
          )}
        </div>
      </section>

      <StudyGoalsModal
        isOpen={isGoalsModalOpen}
        onClose={() => setIsGoalsModalOpen(false)}
        currentGoals={profile?.studyGoals || null}
        onUpdated={handleGoalsUpdated}
      />
    </div>
  );
};
