const prisma = require('../../lib/prisma');
const { notFound, badRequest } = require('../../utils/apiResponse');

const DEFAULT_ENABLED_MENUS = ['dashboard', 'foundation', 'srs', 'listening', 'reading'];

const syncPlanMenuConfig = async (planCode, { allowedMenus, aiDailyLimit, shouldUpdateMenus, shouldUpdateAiLimit }) => {
  const updateData = {};
  if (shouldUpdateMenus) {
    updateData.enabled_menus = allowedMenus;
  }
  if (shouldUpdateAiLimit) {
    updateData.ai_daily_limit = aiDailyLimit;
  }
  await prisma.plan_menu_configs.upsert({
    where: { plan_code: planCode },
    update: updateData,
    create: {
      plan_code: planCode,
      enabled_menus: allowedMenus && allowedMenus.length > 0 ? allowedMenus : DEFAULT_ENABLED_MENUS,
      ai_daily_limit: aiDailyLimit !== undefined ? aiDailyLimit : null
    }
  });
};

exports.getActivePlans = async () => {
  return prisma.subscription_plans.findMany({
    where: { is_active: true },
    orderBy: { price: 'asc' }
  });
};

exports.getAllPlans = async () => {
  return prisma.subscription_plans.findMany({
    orderBy: { created_at: 'desc' }
  });
};

exports.createPlan = async (data) => {
  const allowedMenus = Array.isArray(data.allowed_menus) ? data.allowed_menus : [];
  const aiDailyLimit =
    data.ai_daily_limit !== undefined && data.ai_daily_limit !== null ? Number(data.ai_daily_limit) : null;

  const plan = await prisma.subscription_plans.create({
    data: {
      plan_code: data.plan_code,
      name: data.name,
      description: data.description !== undefined ? data.description : null,
      duration_days: Number(data.duration_days),
      billing_cycle: data.billing_cycle || 'MONTHLY',
      price: Number(data.price),
      discount_price:
        data.discount_price !== undefined && data.discount_price !== null ? Number(data.discount_price) : null,
      ai_daily_limit: aiDailyLimit,
      allowed_menus: allowedMenus,
      features: data.features !== undefined ? data.features : [],
      is_active: data.is_active !== undefined ? Boolean(data.is_active) : true
    }
  });

  if (allowedMenus.length > 0 || aiDailyLimit !== null) {
    await syncPlanMenuConfig(plan.plan_code, {
      allowedMenus,
      aiDailyLimit,
      shouldUpdateMenus: allowedMenus.length > 0,
      shouldUpdateAiLimit: data.ai_daily_limit !== undefined
    });
  }

  return plan;
};

exports.updatePlan = async (id, data) => {
  const planId = Number(id);
  const existing = await prisma.subscription_plans.findUnique({ where: { id: planId } });
  if (!existing) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  const aiDailyLimit =
    data.ai_daily_limit !== undefined
      ? data.ai_daily_limit !== null
        ? Number(data.ai_daily_limit)
        : null
      : undefined;

  const updated = await prisma.subscription_plans.update({
    where: { id: planId },
    data: {
      ...(data.plan_code !== undefined && { plan_code: data.plan_code }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.duration_days !== undefined && { duration_days: Number(data.duration_days) }),
      ...(data.billing_cycle !== undefined && { billing_cycle: data.billing_cycle }),
      ...(data.price !== undefined && { price: Number(data.price) }),
      ...(data.discount_price !== undefined && {
        discount_price: data.discount_price !== null ? Number(data.discount_price) : null
      }),
      ...(aiDailyLimit !== undefined && { ai_daily_limit: aiDailyLimit }),
      ...(data.allowed_menus !== undefined && { allowed_menus: data.allowed_menus || [] }),
      ...(data.features !== undefined && { features: data.features }),
      ...(data.is_active !== undefined && { is_active: Boolean(data.is_active) })
    }
  });

  if (data.allowed_menus !== undefined || data.ai_daily_limit !== undefined) {
    await syncPlanMenuConfig(updated.plan_code, {
      allowedMenus: data.allowed_menus || [],
      aiDailyLimit,
      shouldUpdateMenus: data.allowed_menus !== undefined,
      shouldUpdateAiLimit: aiDailyLimit !== undefined
    });
  }

  return updated;
};

exports.deletePlan = async (id) => {
  const planId = Number(id);
  const existing = await prisma.subscription_plans.findUnique({
    where: { id: planId },
    select: { id: true, plan_code: true }
  });
  if (!existing) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  const now = new Date();
  const [activeSubscriptions, paidOrders, activeActivationCodes] = await Promise.all([
    prisma.user_subscriptions.count({
      where: {
        plan_id: planId,
        status: 'ACTIVE',
        end_date: { gt: now },
        user: { is_delete: '0' }
      }
    }),
    prisma.subscription_orders.count({
      where: {
        plan_id: planId,
        status: 'PAID',
        users: { is_delete: '0' }
      }
    }),
    prisma.activation_codes.count({
      where: {
        plan_id: planId,
        status: 'ACTIVE'
      }
    })
  ]);

  if (activeSubscriptions > 0) {
    throw badRequest('Gói cước vẫn còn thuê bao đang hiệu lực nên không thể xóa. Vui lòng hủy các thuê bao đang hiệu lực trước.');
  }
  if (activeActivationCodes > 0) {
    throw badRequest('Gói cước vẫn còn mã kích hoạt đang hiệu lực nên không thể xóa. Vui lòng thu hồi mã kích hoạt trước.');
  }
  if (paidOrders > 0) {
    throw badRequest('Gói cước đã phát sinh đơn hàng đã thanh toán nên không thể xóa hoàn toàn. Vui lòng chuyển sang Tạm ngừng bán.');
  }

  return prisma.$transaction(async (tx) => {
    await tx.user_subscriptions.deleteMany({ where: { plan_id: planId } });
    await tx.subscription_orders.updateMany({ where: { plan_id: planId }, data: { plan_id: null } });
    await tx.plan_menu_configs.deleteMany({ where: { plan_code: existing.plan_code } });
    return tx.subscription_plans.delete({ where: { id: planId } });
  });
};
