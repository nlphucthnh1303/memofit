const prisma = require('../lib/prisma');
const crypto = require('crypto');
const { randomInt } = crypto;
const stripeService = require('./stripe.service');
const { notFound, badRequest } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

if (!process.env.CLIENT_URL) {
  throw new Error('CLIENT_URL environment variable is required');
}
const CLIENT_URL = process.env.CLIENT_URL;

const generateUniqueOrderCode = async () => {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = Number(`${Date.now()}${randomInt(100, 1000)}`);
    const existing = await prisma.subscription_orders.findUnique({
      where: { order_code: BigInt(candidate) }
    });
    if (!existing) {
      return candidate;
    }
  }
  throw new Error('Không thể tạo mã đơn hàng duy nhất sau nhiều lần thử');
};

exports.getActivePlans = async () => {
  return await prisma.subscription_plans.findMany({
    where: { is_active: true },
    orderBy: { price: 'asc' }
  });
};

exports.getAllPlans = async () => {
  return await prisma.subscription_plans.findMany({
    orderBy: { created_at: 'desc' }
  });
};

exports.createPlan = async (data) => {
  const allowedMenus = Array.isArray(data.allowed_menus) ? data.allowed_menus : [];
  const aiDailyLimit = data.ai_daily_limit !== undefined && data.ai_daily_limit !== null ? Number(data.ai_daily_limit) : null;
  const plan = await prisma.subscription_plans.create({
    data: {
      plan_code: data.plan_code,
      name: data.name,
      description: data.description !== undefined ? data.description : null,
      duration_days: Number(data.duration_days),
      billing_cycle: data.billing_cycle || 'MONTHLY',
      price: Number(data.price),
      discount_price: data.discount_price !== undefined && data.discount_price !== null ? Number(data.discount_price) : null,
      ai_daily_limit: aiDailyLimit,
      allowed_menus: allowedMenus,
      features: data.features !== undefined ? data.features : [],
      is_active: data.is_active !== undefined ? Boolean(data.is_active) : true
    }
  });
  if (allowedMenus.length > 0 || aiDailyLimit !== null) {
    await prisma.plan_menu_configs.upsert({
      where: { plan_code: plan.plan_code },
      update: {
        ...(allowedMenus.length > 0 && { enabled_menus: allowedMenus }),
        ...(data.ai_daily_limit !== undefined && { ai_daily_limit: aiDailyLimit })
      },
      create: {
        plan_code: plan.plan_code,
        enabled_menus: allowedMenus.length > 0 ? allowedMenus : ['dashboard', 'foundation', 'srs', 'listening', 'reading'],
        ai_daily_limit: aiDailyLimit
      }
    });
  }
  return plan;
};

exports.updatePlan = async (id, data) => {
  const planId = Number(id);
  const existing = await prisma.subscription_plans.findUnique({
    where: { id: planId }
  });
  if (!existing) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  const aiDailyLimit = data.ai_daily_limit !== undefined
    ? (data.ai_daily_limit !== null ? Number(data.ai_daily_limit) : null)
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
      ...(data.discount_price !== undefined && { discount_price: data.discount_price !== null ? Number(data.discount_price) : null }),
      ...(aiDailyLimit !== undefined && { ai_daily_limit: aiDailyLimit }),
      ...(data.allowed_menus !== undefined && { allowed_menus: data.allowed_menus || [] }),
      ...(data.features !== undefined && { features: data.features }),
      ...(data.is_active !== undefined && { is_active: Boolean(data.is_active) })
    }
  });

  if (data.allowed_menus !== undefined || data.ai_daily_limit !== undefined) {
    await prisma.plan_menu_configs.upsert({
      where: { plan_code: updated.plan_code },
      update: {
        ...(data.allowed_menus !== undefined && { enabled_menus: data.allowed_menus || [] }),
        ...(aiDailyLimit !== undefined && { ai_daily_limit: aiDailyLimit })
      },
      create: {
        plan_code: updated.plan_code,
        enabled_menus: data.allowed_menus || ['dashboard', 'foundation', 'srs', 'listening', 'reading'],
        ai_daily_limit: aiDailyLimit !== undefined ? aiDailyLimit : null
      }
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

  return await prisma.$transaction(async (tx) => {
    await tx.user_subscriptions.deleteMany({ where: { plan_id: planId } });
    await tx.subscription_orders.updateMany({ where: { plan_id: planId }, data: { plan_id: null } });
    await tx.plan_menu_configs.deleteMany({
      where: { plan_code: existing.plan_code }
    });
    return await tx.subscription_plans.delete({
      where: { id: planId }
    });
  });
};

exports.createCheckoutSession = async ({ userId, planId, clientUrl }) => {
  const uid = Number(userId);
  const pid = Number(planId);

  const [user, plan] = await Promise.all([
    prisma.users.findUnique({ where: { id: uid }, select: { email: true } }),
    prisma.subscription_plans.findUnique({ where: { id: pid } })
  ]);

  if (!plan) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  const finalAmount = plan.discount_price !== null && plan.discount_price !== undefined ? plan.discount_price : plan.price;
  const orderCode = await generateUniqueOrderCode();
  const baseClientUrl = (clientUrl || CLIENT_URL).replace(/\/$/, '');

  const successUrl = `${baseClientUrl}/?payment=success&orderCode=${orderCode}&session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${baseClientUrl}/?payment=cancel&orderCode=${orderCode}`;

  let session;
  try {
    session = await stripeService.createCheckoutSession({
      orderCode,
      amount: finalAmount,
      planName: plan.name,
      planCode: plan.plan_code,
      customerEmail: user?.email,
      successUrl,
      cancelUrl
    });
  } catch (stripeErr) {
    const error = new Error(stripeErr?.message || 'Cổng thanh toán Stripe hiện không khả dụng');
    error.statusCode = stripeErr?.status || 502;
    error.code = 'PAYMENT_GATEWAY_ERROR';
    throw error;
  }

  const order = await prisma.subscription_orders.create({
    data: {
      user_id: uid,
      plan_id: pid,
      order_code: BigInt(orderCode),
      plan_type: plan.plan_code,
      amount: finalAmount,
      status: 'PENDING',
      payos_payment_link_id: session?.id || null
    }
  });

  return {
    orderId: order.id,
    orderCode: String(order.order_code),
    sessionId: session?.id || null,
    checkoutUrl: session?.url || '',
    amount: finalAmount,
    plan: {
      id: plan.id,
      name: plan.name,
      plan_code: plan.plan_code,
      duration_days: plan.duration_days,
      ai_daily_limit: plan.ai_daily_limit ?? null,
      allowed_menus: plan.allowed_menus || []
    }
  };
};

const markOrderPaidAndActivate = async (order) => {
  if (!order.plan_id || !order.plan || !order.plan.duration_days) {
    throw new Error('Đơn hàng không có thông tin gói dịch vụ hợp lệ');
  }
  const durationDays = order.plan.duration_days;
  await prisma.$transaction(async (tx) => {
    const updateResult = await tx.subscription_orders.updateMany({
      where: {
        id: order.id,
        status: { not: 'PAID' }
      },
      data: {
        status: 'PAID',
        paid_at: new Date()
      }
    });

    if (updateResult.count === 1) {
      const now = new Date();
      const latestActive = await tx.user_subscriptions.findFirst({
        where: {
          user_id: order.user_id,
          status: 'ACTIVE',
          end_date: { gt: now }
        },
        orderBy: { end_date: 'desc' }
      });
      const baseTime = latestActive ? latestActive.end_date.getTime() : now.getTime();
      const startDate = now;
      const endDate = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000);

      await tx.user_subscriptions.create({
        data: {
          user_id: order.user_id,
          plan_id: order.plan_id,
          start_date: startDate,
          end_date: endDate,
          status: 'ACTIVE'
        }
      });

      await tx.users.update({
        where: { id: order.user_id },
        data: { role: 'PRO_USER' }
      });
    }
  });
};

exports.handleStripeWebhook = async (rawBody, signature) => {
  let event;
  try {
    event = await stripeService.verifyWebhookEvent(rawBody, signature);
  } catch (verifyError) {
    const error = new Error('Dữ liệu webhook Stripe không hợp lệ hoặc chữ ký sai');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const session = event?.data?.object;
  const rawOrderCode = session?.metadata?.orderCode || session?.client_reference_id;
  if (!rawOrderCode) {
    return { success: true, ignored: true };
  }

  const orderCode = BigInt(rawOrderCode);
  const order = await prisma.subscription_orders.findUnique({
    where: { order_code: orderCode },
    include: { plan: true }
  });

  if (!order) {
    throw notFound('Không tìm thấy đơn hàng');
  }

  if (event.type === 'checkout.session.expired') {
    await prisma.subscription_orders.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'EXPIRED' }
    });
    return { success: false, status: 'EXPIRED', orderId: order.id };
  }

  if (event.type === 'checkout.session.completed' && session.payment_status === 'paid') {
    if (session.amount_total !== undefined && Number(session.amount_total) !== order.amount) {
      throw badRequest('Số tiền thanh toán không khớp với đơn hàng');
    }
    await markOrderPaidAndActivate(order);
    return { success: true, orderId: order.id, status: 'PAID' };
  }

  return { success: false, status: order.status };
};

exports.verifyCheckoutSession = async ({ userId, orderCode, sessionId }) => {
  if (!orderCode) {
    throw badRequest('Thiếu mã đơn hàng');
  }
  const order = await prisma.subscription_orders.findUnique({
    where: { order_code: BigInt(orderCode) },
    include: { plan: true }
  });
  if (!order || order.user_id !== Number(userId)) {
    throw notFound('Không tìm thấy đơn hàng');
  }
  if (order.status === 'PAID') {
    return { success: true, status: 'PAID', orderId: order.id, orderCode: String(order.order_code) };
  }

  const targetSessionId = sessionId || order.payos_payment_link_id;
  if (!targetSessionId) {
    throw badRequest('Đơn hàng chưa có mã phiên thanh toán Stripe');
  }

  let session;
  try {
    session = await stripeService.retrieveCheckoutSession(targetSessionId);
  } catch (err) {
    const error = new Error(err?.message || 'Không thể kiểm tra trạng thái phiên thanh toán Stripe');
    error.statusCode = err?.status || 502;
    throw error;
  }

  if (session.payment_status === 'paid') {
    await markOrderPaidAndActivate(order);
    return { success: true, status: 'PAID', orderId: order.id, orderCode: String(order.order_code) };
  }

  if (session.status === 'expired') {
    await prisma.subscription_orders.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'EXPIRED' }
    });
    return { success: false, status: 'EXPIRED', orderId: order.id, orderCode: String(order.order_code) };
  }

  return { success: false, status: 'PENDING', orderId: order.id, orderCode: String(order.order_code) };
};

exports.getMyOrders = async (userId) => {
  const orders = await prisma.subscription_orders.findMany({
    where: { user_id: Number(userId) },
    include: { plan: true },
    orderBy: { created_at: 'desc' }
  });

  return orders.map((o) => ({
    id: o.id,
    orderCode: String(o.order_code),
    planType: o.plan_type,
    amount: o.amount,
    status: o.status,
    createdAt: o.created_at,
    paidAt: o.paid_at,
    plan: o.plan
  }));
};

exports.getMyActiveSubscription = async (userId) => {
  return await prisma.user_subscriptions.findFirst({
    where: {
      user_id: Number(userId),
      status: 'ACTIVE',
      end_date: { gt: new Date() }
    },
    include: { plan: true },
    orderBy: { end_date: 'desc' }
  });
};

exports.getAdminActiveSubscriptions = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const search = typeof query.search === 'string' ? query.search.trim() : '';

  const where = {
    status: 'ACTIVE',
    user: {
      is_delete: '0',
      ...(search && {
        OR: [
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      })
    }
  };

  const [total, items] = await Promise.all([
    prisma.user_subscriptions.count({ where }),
    prisma.user_subscriptions.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: { id: true, username: true, email: true, current_streak: true }
        },
        plan: true
      },
      orderBy: { end_date: 'desc' }
    })
  ]);

  return {
    items,
    meta: buildMeta(page, limit, total)
  };
};

exports.getAdminSubscriptionsByStatus = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const status = typeof query.status === 'string' && query.status.trim() ? query.status.trim() : 'ACTIVE';

  const where = {
    status,
    user: {
      is_delete: '0',
      ...(search && {
        OR: [
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      })
    }
  };

  const [total, items] = await Promise.all([
    prisma.user_subscriptions.count({ where }),
    prisma.user_subscriptions.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: { id: true, username: true, email: true, current_streak: true }
        },
        plan: true
      },
      orderBy: { end_date: 'desc' }
    })
  ]);

  return {
    items,
    meta: buildMeta(page, limit, total)
  };
};

exports.extendSubscription = async (id, days) => {
  const subscriptionId = Number(id);
  const extraDays = Number(days);
  if (!Number.isInteger(extraDays) || extraDays < 1 || extraDays > 3650) {
    throw badRequest('Số ngày gia hạn phải từ 1 đến 3650');
  }
  const existing = await prisma.user_subscriptions.findUnique({ where: { id: subscriptionId } });
  if (!existing) {
    throw notFound('Không tìm thấy thuê bao');
  }
  if (existing.status === 'CANCELLED') {
    throw badRequest('Thuê bao đã hủy không thể gia hạn');
  }

  const now = new Date();
  const base = existing.end_date > now ? existing.end_date : now;
  const nextEnd = new Date(base.getTime() + extraDays * 24 * 60 * 60 * 1000);

  return await prisma.user_subscriptions.update({
    where: { id: subscriptionId },
    data: { end_date: nextEnd, status: 'ACTIVE' },
    include: { plan: true }
  });
};

exports.cancelSubscription = async (id) => {
  const subscriptionId = Number(id);
  const existing = await prisma.user_subscriptions.findUnique({ where: { id: subscriptionId } });
  if (!existing) {
    throw notFound('Không tìm thấy thuê bao');
  }
  if (existing.status === 'CANCELLED') {
    throw badRequest('Thuê bao đã được hủy trước đó');
  }

  const updated = await prisma.user_subscriptions.update({
    where: { id: subscriptionId },
    data: { status: 'CANCELLED', is_auto_renew: false },
    include: { plan: true }
  });

  const otherActive = await prisma.user_subscriptions.count({
    where: { user_id: existing.user_id, status: 'ACTIVE', end_date: { gt: new Date() } }
  });
  if (otherActive === 0) {
    await prisma.users.updateMany({
      where: { id: existing.user_id, role: { not: 'SUPER_ADMIN' } },
      data: { role: 'USER' }
    });
  }

  return updated;
};

exports.getAdminOrders = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const status = typeof query.status === 'string' ? query.status.trim() : '';

  const where = {
    ...(status && { status })
  };

  const [total, items] = await Promise.all([
    prisma.subscription_orders.count({ where }),
    prisma.subscription_orders.findMany({
      where,
      skip,
      take,
      include: {
        users: {
          select: { id: true, username: true, email: true }
        },
        plan: true
      },
      orderBy: { created_at: 'desc' }
    })
  ]);

  const sanitizedItems = items.map((o) => ({
    id: o.id,
    orderCode: String(o.order_code),
    planType: o.plan_type,
    amount: o.amount,
    status: o.status,
    payosPaymentLinkId: o.payos_payment_link_id,
    createdAt: o.created_at,
    paidAt: o.paid_at,
    user: o.users,
    plan: o.plan
  }));

  return {
    items: sanitizedItems,
    meta: buildMeta(page, limit, total)
  };
};

exports.expireOverdueSubscriptions = async () => {
  const now = new Date();
  const overdueSubscriptions = await prisma.user_subscriptions.findMany({
    where: {
      status: 'ACTIVE',
      end_date: { lt: now }
    }
  });

  for (const sub of overdueSubscriptions) {
    await prisma.user_subscriptions.update({
      where: { id: sub.id },
      data: { status: 'EXPIRED' }
    });

    const otherActive = await prisma.user_subscriptions.count({
      where: {
        user_id: sub.user_id,
        status: 'ACTIVE',
        end_date: { gt: now }
      }
    });

    if (otherActive === 0) {
      await prisma.users.update({
        where: { id: sub.user_id },
        data: { role: 'USER' }
      });
    }
  }

  return { expiredCount: overdueSubscriptions.length };
};

const activateUserPlanInTx = async (tx, { userId, planId, durationDays }) => {
  const now = new Date();
  const latestActive = await tx.user_subscriptions.findFirst({
    where: {
      user_id: userId,
      status: 'ACTIVE',
      end_date: { gt: now }
    },
    orderBy: { end_date: 'desc' }
  });
  const baseTime = latestActive ? latestActive.end_date.getTime() : now.getTime();
  const endDate = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000);

  const sub = await tx.user_subscriptions.create({
    data: {
      user_id: userId,
      plan_id: planId,
      start_date: now,
      end_date: endDate,
      status: 'ACTIVE'
    },
    include: { plan: true }
  });

  await tx.users.update({
    where: { id: userId },
    data: { role: 'PRO_USER' }
  });

  return sub;
};

exports.adminActivatePlan = async ({ userId, planId, durationDays }) => {
  const uid = Number(userId);
  const pid = Number(planId);
  const [user, plan] = await Promise.all([
    prisma.users.findFirst({ where: { id: uid, is_delete: '0' } }),
    prisma.subscription_plans.findUnique({ where: { id: pid } })
  ]);
  if (!user) throw notFound('Không tìm thấy học viên');
  if (!plan) throw notFound('Không tìm thấy gói cước');
  const days = durationDays ? Number(durationDays) : plan.duration_days;

  return prisma.$transaction((tx) => activateUserPlanInTx(tx, { userId: uid, planId: pid, durationDays: days }));
};

exports.adminApproveOrder = async (orderId) => {
  const oid = Number(orderId);
  const order = await prisma.subscription_orders.findUnique({
    where: { id: oid },
    include: { plan: true }
  });
  if (!order) throw notFound('Không tìm thấy đơn hàng');
  if (order.status === 'PAID') throw badRequest('Đơn hàng này đã được thanh toán');
  if (!order.plan_id || !order.plan) throw badRequest('Đơn hàng không có gói cước hợp lệ');

  return prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.subscription_orders.update({
      where: { id: oid },
      data: { status: 'PAID', paid_at: new Date() }
    });
    const subscription = await activateUserPlanInTx(tx, {
      userId: order.user_id,
      planId: order.plan_id,
      durationDays: order.plan.duration_days
    });
    return {
      order: {
        ...updatedOrder,
        order_code: String(updatedOrder.order_code),
        orderCode: String(updatedOrder.order_code)
      },
      subscription
    };
  });
};

exports.reconcileOrder = async (orderId) => {
  const oid = Number(orderId);
  const order = await prisma.subscription_orders.findUnique({
    where: { id: oid },
    include: { plan: true }
  });
  if (!order) throw notFound('Không tìm thấy đơn hàng');

  if (order.status === 'PAID') {
    return {
      ...order,
      order_code: String(order.order_code),
      orderCode: String(order.order_code)
    };
  }

  if (!order.payos_payment_link_id) {
    throw badRequest('Đơn hàng chưa có mã phiên Stripe để đối soát');
  }

  let stripeSession;
  try {
    stripeSession = await stripeService.retrieveCheckoutSession(order.payos_payment_link_id);
  } catch (err) {
    const error = new Error(err?.message || 'Không thể kết nối Stripe để đối soát đơn hàng');
    error.statusCode = err?.status || 502;
    throw error;
  }

  if (stripeSession?.payment_status === 'paid') {
    if (!order.plan_id || !order.plan) {
      throw badRequest('Đơn hàng không có thông tin gói cước hợp lệ');
    }
    const result = await exports.adminApproveOrder(order.id);
    return result.order;
  }

  if (stripeSession?.status === 'expired') {
    const updated = await prisma.subscription_orders.update({
      where: { id: oid },
      data: { status: 'EXPIRED' }
    });
    return {
      ...updated,
      order_code: String(updated.order_code),
      orderCode: String(updated.order_code)
    };
  }

  return {
    ...order,
    order_code: String(order.order_code),
    orderCode: String(order.order_code)
  };
};

exports.listActivationCodes = async () => {
  return prisma.activation_codes.findMany({
    include: { plan: true },
    orderBy: { created_at: 'desc' }
  });
};

exports.createActivationCode = async ({ planId, durationDays, maxUses = 1, expiresAt = null, createdBy = null }) => {
  const pid = Number(planId);
  const plan = await prisma.subscription_plans.findUnique({ where: { id: pid } });
  if (!plan) throw notFound('Không tìm thấy gói cước');

  const rawCode = `MF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  return prisma.activation_codes.create({
    data: {
      code: rawCode,
      plan_id: pid,
      duration_days: durationDays ? Number(durationDays) : plan.duration_days,
      max_uses: Number(maxUses || 1),
      expires_at: expiresAt ? new Date(expiresAt) : null,
      created_by: createdBy ? Number(createdBy) : null,
      status: 'ACTIVE'
    },
    include: { plan: true }
  });
};

exports.revokeActivationCode = async (codeId) => {
  const cid = Number(codeId);
  const existing = await prisma.activation_codes.findUnique({ where: { id: cid } });
  if (!existing) throw notFound('Không tìm thấy mã kích hoạt');
  return prisma.activation_codes.update({
    where: { id: cid },
    data: { status: 'REVOKED' },
    include: { plan: true }
  });
};

exports.redeemActivationCode = async (userId, rawCode) => {
  const uid = Number(userId);
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) throw badRequest('Mã kích hoạt không được để trống');

  return prisma.$transaction(async (tx) => {
    const record = await tx.activation_codes.findUnique({
      where: { code },
      include: { plan: true }
    });
    if (!record) throw notFound('Mã kích hoạt không tồn tại');
    if (record.status !== 'ACTIVE') throw badRequest('Mã kích hoạt đã bị thu hồi hoặc đã sử dụng hết');
    if (record.expires_at && record.expires_at <= new Date()) {
      throw badRequest('Mã kích hoạt đã hết hạn');
    }
    if (record.used_count >= record.max_uses) {
      throw badRequest('Mã kích hoạt đã hết lượt sử dụng');
    }

    const nextUsed = record.used_count + 1;
    await tx.activation_codes.update({
      where: { id: record.id },
      data: {
        used_count: nextUsed,
        status: nextUsed >= record.max_uses ? 'USED' : 'ACTIVE',
        redeemed_by: uid,
        redeemed_at: new Date()
      }
    });

    const days = record.duration_days || record.plan.duration_days;
    const subscription = await activateUserPlanInTx(tx, {
      userId: uid,
      planId: record.plan_id,
      durationDays: days
    });

    return { code: record.code, subscription };
  });
};
