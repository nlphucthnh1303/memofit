const crypto = require('crypto');
const { randomInt } = crypto;
const prisma = require('../../lib/prisma');
const stripeService = require('../stripe.service');
const { notFound, badRequest } = require('../../utils/apiResponse');
const { activateUserPlanInTx } = require('./shared');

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
      await activateUserPlanInTx(tx, {
        userId: order.user_id,
        planId: order.plan_id,
        durationDays
      });
    }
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

  const finalAmount =
    plan.discount_price !== null && plan.discount_price !== undefined ? plan.discount_price : plan.price;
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

exports.handleStripeWebhook = async (rawBody, signature) => {
  let event;
  try {
    event = await stripeService.verifyWebhookEvent(rawBody, signature);
  } catch {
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

  const order = await prisma.subscription_orders.findUnique({
    where: { order_code: BigInt(rawOrderCode) },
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
    error.code = err?.code || 'STRIPE_GATEWAY_ERROR';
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
  return prisma.user_subscriptions.findFirst({
    where: {
      user_id: Number(userId),
      status: 'ACTIVE',
      end_date: { gt: new Date() }
    },
    include: { plan: true },
    orderBy: { end_date: 'desc' }
  });
};
