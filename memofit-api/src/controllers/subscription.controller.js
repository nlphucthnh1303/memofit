const subscriptionService = require('../services/subscription.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId } = require('../utils/requestContext');

exports.getPlans = async (req, res) => {
  const plans = await subscriptionService.getActivePlans();
  return sendSuccess(res, plans);
};

exports.getAllPlans = async (req, res) => {
  const plans = await subscriptionService.getAllPlans();
  return sendSuccess(res, plans);
};

exports.createPlan = async (req, res) => {
  const plan = await subscriptionService.createPlan(req.body);
  return sendSuccess(res, plan, { status: 201 });
};

exports.updatePlan = async (req, res) => {
  const plan = await subscriptionService.updatePlan(req.params.id, req.body);
  return sendSuccess(res, plan);
};

exports.deletePlan = async (req, res) => {
  const plan = await subscriptionService.deletePlan(req.params.id);
  return sendSuccess(res, plan);
};

exports.checkout = async (req, res) => {
  const { planId, clientUrl } = req.body;
  const session = await subscriptionService.createCheckoutSession({
    userId: resolveUserId(req),
    planId,
    clientUrl
  });
  return sendSuccess(res, session);
};

exports.handleWebhook = async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const result = await subscriptionService.handleStripeWebhook(req.rawBody || req.body, signature);
  return sendSuccess(res, result);
};

exports.verifySession = async (req, res) => {
  const { orderCode, sessionId } = req.body || {};
  const result = await subscriptionService.verifyCheckoutSession({
    userId: resolveUserId(req),
    orderCode,
    sessionId
  });
  return sendSuccess(res, result);
};

exports.getMyOrders = async (req, res) => {
  const orders = await subscriptionService.getMyOrders(resolveUserId(req));
  return sendSuccess(res, orders);
};

exports.getMySubscription = async (req, res) => {
  const sub = await subscriptionService.getMyActiveSubscription(resolveUserId(req));
  return sendSuccess(res, sub);
};

exports.getAdminActiveSubscriptions = async (req, res) => {
  const { items, meta } = await subscriptionService.getAdminActiveSubscriptions(req.query);
  return sendSuccess(res, items, { meta });
};

exports.getAdminOrders = async (req, res) => {
  const { items, meta } = await subscriptionService.getAdminOrders(req.query);
  return sendSuccess(res, items, { meta });
};

exports.triggerCronExpire = async (req, res) => {
  const result = await subscriptionService.expireOverdueSubscriptions();
  return sendSuccess(res, result);
};

exports.getAdminSubscriptionsByStatus = async (req, res) => {
  const { items, meta } = await subscriptionService.getAdminSubscriptionsByStatus(req.query);
  return sendSuccess(res, items, { meta });
};

exports.extendSubscription = async (req, res) => {
  const result = await subscriptionService.extendSubscription(req.params.id, req.body?.days);
  return sendSuccess(res, result, { message: 'Đã gia hạn thuê bao' });
};

exports.cancelSubscription = async (req, res) => {
  const result = await subscriptionService.cancelSubscription(req.params.id);
  return sendSuccess(res, result, { message: 'Đã hủy thuê bao' });
};

exports.adminActivatePlan = async (req, res) => {
  const result = await subscriptionService.adminActivatePlan(req.body);
  return sendSuccess(res, result, { status: 201, message: 'Đã kích hoạt gói cho học viên' });
};

exports.adminApproveOrder = async (req, res) => {
  const result = await subscriptionService.adminApproveOrder(req.params.id);
  return sendSuccess(res, result, { message: 'Đã duyệt đơn nâng cấp' });
};

exports.adminReconcileOrder = async (req, res) => {
  const result = await subscriptionService.reconcileOrder(req.params.id);
  return sendSuccess(res, result, { message: 'Đã đối soát đơn với Stripe' });
};

exports.listActivationCodes = async (req, res) => {
  const items = await subscriptionService.listActivationCodes();
  return sendSuccess(res, items);
};

exports.createActivationCode = async (req, res) => {
  const item = await subscriptionService.createActivationCode({ ...req.body, createdBy: resolveUserId(req) });
  return sendSuccess(res, item, { status: 201, message: 'Đã tạo mã kích hoạt' });
};

exports.revokeActivationCode = async (req, res) => {
  const item = await subscriptionService.revokeActivationCode(req.params.id);
  return sendSuccess(res, item, { message: 'Đã thu hồi mã kích hoạt' });
};

exports.redeemActivationCode = async (req, res) => {
  const result = await subscriptionService.redeemActivationCode(resolveUserId(req), req.body.code);
  return sendSuccess(res, result, { message: 'Kích hoạt gói Pro thành công' });
};
