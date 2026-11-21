const prisma = require('../lib/prisma');
const { randomInt } = require('crypto');
const payosService = require('./payos.service');
const { notFound } = require('../utils/apiResponse');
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
  return await prisma.subscription_plans.create({
    data: {
      plan_code: data.plan_code,
      name: data.name,
      description: data.description !== undefined ? data.description : null,
      duration_days: Number(data.duration_days),
      price: Number(data.price),
      discount_price: data.discount_price !== undefined && data.discount_price !== null ? Number(data.discount_price) : null,
      features: data.features !== undefined ? data.features : [],
      is_active: data.is_active !== undefined ? Boolean(data.is_active) : true
    }
  });
};

exports.updatePlan = async (id, data) => {
  const planId = Number(id);
  const existing = await prisma.subscription_plans.findUnique({
    where: { id: planId }
  });
  if (!existing) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  return await prisma.subscription_plans.update({
    where: { id: planId },
    data: {
      ...(data.plan_code !== undefined && { plan_code: data.plan_code }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.duration_days !== undefined && { duration_days: Number(data.duration_days) }),
      ...(data.price !== undefined && { price: Number(data.price) }),
      ...(data.discount_price !== undefined && { discount_price: data.discount_price !== null ? Number(data.discount_price) : null }),
      ...(data.features !== undefined && { features: data.features }),
      ...(data.is_active !== undefined && { is_active: Boolean(data.is_active) })
    }
  });
};

exports.deletePlan = async (id) => {
  const planId = Number(id);
  const existing = await prisma.subscription_plans.findUnique({
    where: { id: planId }
  });
  if (!existing) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  return await prisma.subscription_plans.update({
    where: { id: planId },
    data: { is_active: false }
  });
};

exports.createCheckoutSession = async ({ userId, planId, clientUrl }) => {
  const uid = Number(userId);
  const pid = Number(planId);

  const plan = await prisma.subscription_plans.findUnique({
    where: { id: pid }
  });

  if (!plan) {
    throw notFound('Không tìm thấy gói dịch vụ');
  }

  const finalAmount = plan.discount_price !== null && plan.discount_price !== undefined ? plan.discount_price : plan.price;
  const orderCode = await generateUniqueOrderCode();
  const baseClientUrl = (clientUrl || CLIENT_URL).replace(/\/$/, '');

  const returnUrl = `${baseClientUrl}/payment/success?orderCode=${orderCode}`;
  const cancelUrl = `${baseClientUrl}/payment/cancel?orderCode=${orderCode}`;

  let paymentLink;
  try {
    paymentLink = await payosService.createPaymentLink({
      orderCode,
      amount: finalAmount,
      description: `Thanh toan ${plan.plan_code}`.slice(0, 25),
      returnUrl,
      cancelUrl
    });
  } catch (payosErr) {
    const error = new Error('Cổng thanh toán hiện không khả dụng');
    error.statusCode = 502;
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
      payos_payment_link_id: paymentLink?.paymentLinkId || null
    }
  });

  return {
    orderId: order.id,
    orderCode: String(order.order_code),
    checkoutUrl: paymentLink.checkoutUrl,
    amount: finalAmount,
    plan: {
      id: plan.id,
      name: plan.name,
      plan_code: plan.plan_code,
      duration_days: plan.duration_days
    }
  };
};

exports.handlePayOSWebhook = async (webhookBody) => {
  let webhookData;
  try {
    webhookData = await payosService.verifyPaymentWebhook(webhookBody);
  } catch (verifyError) {
    const error = new Error('Dữ liệu webhook không hợp lệ hoặc chữ ký sai');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  if (!webhookData || webhookData.code !== '00') {
    return { success: false, message: 'Giao dịch chưa hoàn tất hoặc thất bại' };
  }

  const orderCode = BigInt(webhookData.orderCode);
  const order = await prisma.subscription_orders.findUnique({
    where: { order_code: orderCode },
    include: { plan: true }
  });

  if (!order || order.amount !== webhookData.amount) {
    const error = new Error('Đơn hàng không hợp lệ hoặc số tiền không khớp');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  if (!order.plan_id || !order.plan || !order.plan.duration_days) {
    throw new Error('Đơn hàng không có thông tin gói dịch vụ hợp lệ');
  }

  const durationDays = order.plan.duration_days;
  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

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

  return { success: true, orderId: order.id, status: 'PAID' };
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
    ...(search && {
      user: {
        OR: [
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      }
    })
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
