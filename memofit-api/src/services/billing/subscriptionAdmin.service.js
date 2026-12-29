const prisma = require('../../lib/prisma');
const stripeService = require('../stripe.service');
const { expireOverdueSubscriptions } = require('../../jobs/subscriptionExpiry.job');
const { notFound, badRequest } = require('../../utils/apiResponse');
const { parsePagination, buildMeta } = require('../../utils/pagination');
const { activateUserPlanInTx } = require('./shared');

const queryAdminSubscriptions = async (query = {}, defaultStatus = 'ACTIVE') => {
  const { page, limit, skip, take } = parsePagination(query);
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const status = typeof query.status === 'string' && query.status.trim() ? query.status.trim() : defaultStatus;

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

exports.getAdminActiveSubscriptions = (query = {}) => queryAdminSubscriptions({ ...query, status: 'ACTIVE' });

exports.getAdminSubscriptionsByStatus = (query = {}) => queryAdminSubscriptions(query, 'ACTIVE');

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

  return prisma.user_subscriptions.update({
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

  return {
    items: items.map((o) => ({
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
    })),
    meta: buildMeta(page, limit, total)
  };
};

exports.expireOverdueSubscriptions = () => expireOverdueSubscriptions();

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
    error.code = err?.code || 'STRIPE_GATEWAY_ERROR';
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
