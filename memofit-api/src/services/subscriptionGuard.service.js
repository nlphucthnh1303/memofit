const prisma = require('../lib/prisma');
const { AppError } = require('../utils/apiResponse');

const DEFAULT_FREE_DAILY_AI_CREDITS = 5;
const STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN', 'MODERATOR'];

const startOfLocalDay = (date = new Date()) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const getConfiguredFreeDailyCredits = async () => {
  const cfg = await prisma.system_configurations.findUnique({
    where: { config_key: 'FREE_DAILY_AI_CREDITS' }
  });
  const parsed = cfg ? Number(cfg.config_value) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_FREE_DAILY_AI_CREDITS;
};

const getUserAccessContext = async (userId) => {
  const uid = Number(userId);
  if (!uid) {
    return {
      isPro: false,
      aiCreditsRemaining: 0,
      dailyLimit: DEFAULT_FREE_DAILY_AI_CREDITS,
      role: 'GUEST'
    };
  }

  const now = new Date();
  const [user, activeSubscription, dailyLimit] = await Promise.all([
    prisma.users.findFirst({
      where: { id: uid, is_delete: '0' },
      select: {
        id: true,
        role: true,
        ai_credits_remaining: true,
        ai_credits_reset_at: true
      }
    }),
    prisma.user_subscriptions.findFirst({
      where: {
        user_id: uid,
        status: 'ACTIVE',
        end_date: { gt: now }
      },
      orderBy: { end_date: 'desc' }
    }),
    getConfiguredFreeDailyCredits()
  ]);

  if (!user) {
    return {
      isPro: false,
      aiCreditsRemaining: 0,
      dailyLimit,
      role: 'USER'
    };
  }

  const isPro =
    user.role === 'PRO_USER' ||
    STAFF_ROLES.includes(user.role) ||
    Boolean(activeSubscription);

  const todayStart = startOfLocalDay(now);
  let remaining = typeof user.ai_credits_remaining === 'number' ? user.ai_credits_remaining : dailyLimit;

  if (!isPro && (!user.ai_credits_reset_at || user.ai_credits_reset_at < todayStart)) {
    const updated = await prisma.users.update({
      where: { id: uid },
      data: {
        ai_credits_remaining: dailyLimit,
        ai_credits_reset_at: now
      },
      select: { ai_credits_remaining: true }
    });
    remaining = updated.ai_credits_remaining;
  }

  return {
    isPro,
    aiCreditsRemaining: isPro ? null : remaining,
    dailyLimit,
    role: user.role
  };
};

const assertTierAccess = async (userId, accessTier = 'FREE') => {
  if (String(accessTier || 'FREE').toUpperCase() !== 'PRO') {
    return getUserAccessContext(userId);
  }
  const context = await getUserAccessContext(userId);
  if (!context.isPro) {
    throw new AppError(
      403,
      'PRO_REQUIRED',
      'Nội dung chuyên sâu này thuộc gói PRO. Vui lòng nâng cấp tài khoản để mở khóa.'
    );
  }
  return context;
};

const consumeAiCredit = async (userId) => {
  const uid = Number(userId);
  const context = await getUserAccessContext(uid);

  if (context.isPro) {
    return { isPro: true, aiCreditsRemaining: null };
  }

  if ((context.aiCreditsRemaining ?? 0) <= 0) {
    throw new AppError(
      403,
      'AI_CREDITS_EXHAUSTED',
      `Bạn đã dùng hết ${context.dailyLimit} lượt AI miễn phí hôm nay. Nâng cấp gói PRO để sử dụng không giới hạn.`
    );
  }

  const updated = await prisma.users.update({
    where: { id: uid },
    data: {
      ai_credits_remaining: { decrement: 1 }
    },
    select: { ai_credits_remaining: true }
  });

  return {
    isPro: false,
    aiCreditsRemaining: Math.max(0, updated.ai_credits_remaining)
  };
};

module.exports = {
  getUserAccessContext,
  assertTierAccess,
  consumeAiCredit
};
