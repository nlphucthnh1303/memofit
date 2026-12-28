const prisma = require('../lib/prisma');
const { AppError } = require('../utils/apiResponse');

const LEARNER_MENU_ITEMS = [
  { key: 'dashboard', label: 'Tổng quan tiến độ', description: 'Theo dõi tiến độ kỹ năng, Daily Mix và bản đồ điểm yếu' },
  { key: 'foundation', label: 'Nền tảng TOEIC', description: 'Học từ vựng và ngữ pháp theo cấp độ CEFR và Unit' },
  { key: 'listening', label: 'Listening (Part 1–4)', description: 'Luyện nghe TOEIC theo từng Part' },
  { key: 'reading', label: 'Reading (Part 5–7)', description: 'Luyện đọc hiểu TOEIC và gia sư AI' },
  { key: 'speaking', label: 'Speaking (11 câu)', description: 'Luyện nói TOEIC và chấm phát âm AI' },
  { key: 'writing', label: 'Writing (8 câu)', description: 'Luyện viết TOEIC và chấm Rubric AI' },
  { key: 'srs', label: 'Ôn tập từ vựng', description: 'Ôn tập ngắt quãng SM-2' },
  { key: 'adaptive', label: 'Mục tiêu & Lỗi sai', description: 'Tổng hợp lỗi sai và bài luyện thích ứng' },
  { key: 'notebook', label: 'Sổ tay từ vựng', description: 'Lưu từ vựng và ghi chú cá nhân' },
  { key: 'exam', label: 'Đề thi thử', description: 'Làm đề thi thử TOEIC đầy đủ' },
  { key: 'profile', label: 'Hồ sơ học viên', description: 'Xem thông tin cá nhân và gói đang dùng' }
];

const ALL_MENU_KEYS = LEARNER_MENU_ITEMS.map((item) => item.key);
const STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN', 'MODERATOR'];

const startOfLocalDay = (date = new Date()) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const readFeatureStates = async () => {
  const row = await prisma.system_configurations.findUnique({
    where: { config_key: 'FEATURE_STATES' }
  });
  if (!row || !row.config_value) {
    return {};
  }
  try {
    const parsed = JSON.parse(row.config_value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const isStaffPrincipal = (user) =>
  Boolean(user && (STAFF_ROLES.includes(user.role) || user.isSuperAdmin || Boolean(user.role_id)));

const resolveEnabledMenus = (baseMenus, menuOverrides) => {
  const activeSet = new Set(Array.isArray(baseMenus) ? baseMenus : ALL_MENU_KEYS);
  if (menuOverrides && typeof menuOverrides === 'object' && !Array.isArray(menuOverrides)) {
    for (const [key, enabled] of Object.entries(menuOverrides)) {
      if (!ALL_MENU_KEYS.includes(key)) {
        continue;
      }
      if (enabled === true) {
        activeSet.add(key);
      } else if (enabled === false) {
        activeSet.delete(key);
      }
    }
  }
  return ALL_MENU_KEYS.filter((key) => activeSet.has(key));
};

const getUserAccessContext = async (userId) => {
  const uid = Number(userId);
  if (!uid) {
    return {
      isPro: false,
      planCode: 'GUEST',
      enabledMenus: [...ALL_MENU_KEYS],
      aiDailyLimit: 0,
      aiCreditsUsedToday: 0,
      aiCreditsRemaining: 0,
      dailyLimit: 0,
      role: 'GUEST'
    };
  }

  const now = new Date();
  const todayStart = startOfLocalDay(now);

  const [user, activeSubscription, userOverride, usedToday, featureStates] = await Promise.all([
    prisma.users.findFirst({
      where: { id: uid, is_delete: '0' },
      select: {
        id: true,
        role: true,
        role_id: true
      }
    }),
    prisma.user_subscriptions.findFirst({
      where: {
        user_id: uid,
        status: 'ACTIVE',
        end_date: { gt: now }
      },
      include: { plan: true },
      orderBy: { end_date: 'desc' }
    }),
    prisma.user_menu_overrides.findUnique({
      where: { user_id: uid }
    }),
    prisma.ai_usage_logs.count({
      where: {
        user_id: uid,
        status: 'SUCCESS',
        created_at: { gte: todayStart }
      }
    }),
    readFeatureStates()
  ]);

  if (!user) {
    return {
      isPro: false,
      planCode: 'FREE',
      enabledMenus: [...ALL_MENU_KEYS],
      aiDailyLimit: 0,
      aiCreditsUsedToday: 0,
      aiCreditsRemaining: 0,
      dailyLimit: 0,
      role: 'USER'
    };
  }

  if (isStaffPrincipal(user)) {
    return {
      isPro: true,
      planCode: 'STAFF',
      enabledMenus: [...ALL_MENU_KEYS],
      aiDailyLimit: null,
      aiCreditsUsedToday: usedToday,
      aiCreditsRemaining: null,
      dailyLimit: null,
      role: user.role
    };
  }

  let isPro = Boolean(activeSubscription);
  if (!activeSubscription && user.role === 'PRO_USER') {
    const hasAnySubscription = await prisma.user_subscriptions.findFirst({
      where: { user_id: uid },
      select: { id: true }
    });
    if (!hasAnySubscription) {
      isPro = true;
    } else {
      await prisma.user_subscriptions.updateMany({
        where: { user_id: uid, status: 'ACTIVE', end_date: { lte: now } },
        data: { status: 'EXPIRED' }
      });
      await prisma.users.updateMany({
        where: { id: uid, role: 'PRO_USER' },
        data: { role: 'USER' }
      });
      isPro = false;
    }
  }
  const planCode = isPro ? (activeSubscription?.plan?.plan_code || 'PRO_1M') : 'FREE';

  const planMenuConfig = await prisma.plan_menu_configs.findUnique({
    where: { plan_code: planCode }
  });

  const baseMenus =
    planMenuConfig?.enabled_menus ||
    activeSubscription?.plan?.allowed_menus ||
    ALL_MENU_KEYS;

  const resolvedMenus = resolveEnabledMenus(baseMenus, userOverride?.menu_overrides);
  const enabledMenus = resolvedMenus.filter(
    (key) => featureStates[`MENU_${key.toUpperCase()}`]?.enabled !== false
  );

  let aiDailyLimit;
  if (featureStates.AI_GRADING_DAILY?.enabled === false) {
    aiDailyLimit = 0;
  } else if (userOverride && userOverride.ai_daily_limit_override !== null && userOverride.ai_daily_limit_override !== undefined) {
    aiDailyLimit = userOverride.ai_daily_limit_override < 0 ? null : userOverride.ai_daily_limit_override;
  } else if (planMenuConfig) {
    aiDailyLimit = planMenuConfig.ai_daily_limit;
  } else if (activeSubscription?.plan && activeSubscription.plan.ai_daily_limit !== undefined) {
    aiDailyLimit = activeSubscription.plan.ai_daily_limit;
  } else {
    aiDailyLimit = isPro ? null : 5;
  }

  const aiCreditsRemaining = aiDailyLimit === null ? null : Math.max(0, aiDailyLimit - usedToday);

  return {
    isPro,
    planCode,
    enabledMenus,
    aiDailyLimit,
    aiCreditsUsedToday: usedToday,
    aiCreditsRemaining,
    dailyLimit: aiDailyLimit,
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

const assertAiQuota = async (userId) => {
  const uid = Number(userId);
  const context = await getUserAccessContext(uid);
  if (context.aiDailyLimit !== null && context.aiCreditsRemaining <= 0) {
    throw new AppError(
      403,
      'AI_CREDITS_EXHAUSTED',
      `Bạn đã sử dụng hết ${context.aiDailyLimit} lượt AI hôm nay. Vui lòng thử lại vào ngày mai hoặc nâng cấp gói.`
    );
  }
  return context;
};

const consumeAiCredit = async (userId, featureCode = 'GENERAL_AI', modelName = null) => {
  const uid = Number(userId);
  const initialContext = await getUserAccessContext(uid);
  const todayStart = startOfLocalDay(new Date());

  return await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${uid})`;

    const usedToday = await tx.ai_usage_logs.count({
      where: {
        user_id: uid,
        status: 'SUCCESS',
        created_at: { gte: todayStart }
      }
    });

    if (initialContext.aiDailyLimit !== null && usedToday >= initialContext.aiDailyLimit) {
      throw new AppError(
        403,
        'AI_CREDITS_EXHAUSTED',
        `Bạn đã sử dụng hết ${initialContext.aiDailyLimit} lượt AI hôm nay. Vui lòng thử lại vào ngày mai hoặc nâng cấp gói.`
      );
    }

    await tx.ai_usage_logs.create({
      data: {
        user_id: uid,
        feature_code: featureCode,
        model_name: modelName,
        status: 'SUCCESS'
      }
    });

    const remaining = initialContext.aiDailyLimit === null ? null : Math.max(0, initialContext.aiDailyLimit - usedToday - 1);
    return {
      isPro: initialContext.isPro,
      aiDailyLimit: initialContext.aiDailyLimit,
      aiCreditsRemaining: remaining
    };
  });
};

const assertMenuAccess = async (user, menuKey) => {
  if (!user || !user.id) {
    throw new AppError(401, 'UNAUTHORIZED', 'Yêu cầu xác thực tài khoản');
  }
  if (isStaffPrincipal(user)) {
    return;
  }
  const context = await getUserAccessContext(user.id);
  if (!context.enabledMenus.includes(menuKey)) {
    throw new AppError(
      403,
      'MENU_DISABLED',
      'Tính năng này hiện chưa được bật cho gói hoặc tài khoản của bạn'
    );
  }
};

const requireMenuAccess = (menuKeyOrResolver) => async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, 'UNAUTHORIZED', 'Yêu cầu xác thực tài khoản');
    }
    if (isStaffPrincipal(req.user)) {
      return next();
    }
    const target = typeof menuKeyOrResolver === 'function' ? menuKeyOrResolver(req) : menuKeyOrResolver;
    const keys = Array.isArray(target) ? target : [target];
    const context = await getUserAccessContext(req.user.id);
    const hasAny = keys.some((k) => context.enabledMenus.includes(k));
    if (!hasAny) {
      throw new AppError(
        403,
        'MENU_DISABLED',
        'Tính năng này hiện chưa được bật cho gói hoặc tài khoản của bạn'
      );
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  LEARNER_MENU_ITEMS,
  ALL_MENU_KEYS,
  getUserAccessContext,
  assertTierAccess,
  assertAiQuota,
  consumeAiCredit,
  assertMenuAccess,
  requireMenuAccess
};
