const subscriptionService = require('../services/subscription.service');
const { sendSuccess } = require('../utils/apiResponse');

exports.getPlans = async (req, res, next) => {
  try {
    const plans = await subscriptionService.getActivePlans();
    return sendSuccess(res, plans);
  } catch (error) {
    return next(error);
  }
};

exports.getAllPlans = async (req, res, next) => {
  try {
    const plans = await subscriptionService.getAllPlans();
    return sendSuccess(res, plans);
  } catch (error) {
    return next(error);
  }
};

exports.createPlan = async (req, res, next) => {
  try {
    const plan = await subscriptionService.createPlan(req.body);
    return sendSuccess(res, plan, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updatePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    const plan = await subscriptionService.updatePlan(id, req.body);
    return sendSuccess(res, plan);
  } catch (error) {
    return next(error);
  }
};

exports.deletePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    const plan = await subscriptionService.deletePlan(id);
    return sendSuccess(res, plan);
  } catch (error) {
    return next(error);
  }
};

exports.checkout = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { planId, clientUrl } = req.body;
    const session = await subscriptionService.createCheckoutSession({
      userId,
      planId,
      clientUrl
    });
    return sendSuccess(res, session);
  } catch (error) {
    return next(error);
  }
};

exports.handleWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['stripe-signature'];
    const result = await subscriptionService.handleStripeWebhook(req.rawBody || req.body, signature);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.verifySession = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { orderCode, sessionId } = req.body || {};
    const result = await subscriptionService.verifyCheckoutSession({ userId, orderCode, sessionId });
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const orders = await subscriptionService.getMyOrders(userId);
    return sendSuccess(res, orders);
  } catch (error) {
    return next(error);
  }
};

exports.getMySubscription = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const sub = await subscriptionService.getMyActiveSubscription(userId);
    return sendSuccess(res, sub);
  } catch (error) {
    return next(error);
  }
};

exports.getAdminActiveSubscriptions = async (req, res, next) => {
  try {
    const { items, meta } = await subscriptionService.getAdminActiveSubscriptions(req.query);
    return sendSuccess(res, items, { meta });
  } catch (error) {
    return next(error);
  }
};

exports.getAdminOrders = async (req, res, next) => {
  try {
    const { items, meta } = await subscriptionService.getAdminOrders(req.query);
    return sendSuccess(res, items, { meta });
  } catch (error) {
    return next(error);
  }
};

exports.triggerCronExpire = async (req, res, next) => {
  try {
    const result = await subscriptionService.expireOverdueSubscriptions();
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.getAdminSubscriptionsByStatus = async (req, res, next) => {
  try {
    const { items, meta } = await subscriptionService.getAdminSubscriptionsByStatus(req.query);
    return sendSuccess(res, items, { meta });
  } catch (error) {
    return next(error);
  }
};

exports.extendSubscription = async (req, res, next) => {
  try {
    const result = await subscriptionService.extendSubscription(req.params.id, req.body?.days);
    return sendSuccess(res, result, { message: 'Đã gia hạn thuê bao' });
  } catch (error) {
    return next(error);
  }
};

exports.cancelSubscription = async (req, res, next) => {
  try {
    const result = await subscriptionService.cancelSubscription(req.params.id);
    return sendSuccess(res, result, { message: 'Đã hủy thuê bao' });
  } catch (error) {
    return next(error);
  }
};

exports.adminActivatePlan = async (req, res, next) => {
  try {
    const result = await subscriptionService.adminActivatePlan(req.body);
    return sendSuccess(res, result, { status: 201, message: 'Đã kích hoạt gói cho học viên' });
  } catch (error) {
    return next(error);
  }
};

exports.adminApproveOrder = async (req, res, next) => {
  try {
    const result = await subscriptionService.adminApproveOrder(req.params.id);
    return sendSuccess(res, result, { message: 'Đã duyệt đơn nâng cấp' });
  } catch (error) {
    return next(error);
  }
};

exports.adminReconcileOrder = async (req, res, next) => {
  try {
    const result = await subscriptionService.reconcileOrder(req.params.id);
    return sendSuccess(res, result, { message: 'Đã đối soát đơn với PayOS' });
  } catch (error) {
    return next(error);
  }
};

exports.listActivationCodes = async (req, res, next) => {
  try {
    const items = await subscriptionService.listActivationCodes();
    return sendSuccess(res, items);
  } catch (error) {
    return next(error);
  }
};

exports.createActivationCode = async (req, res, next) => {
  try {
    const createdBy = req.user.userId || req.user.id;
    const item = await subscriptionService.createActivationCode({ ...req.body, createdBy });
    return sendSuccess(res, item, { status: 201, message: 'Đã tạo mã kích hoạt' });
  } catch (error) {
    return next(error);
  }
};

exports.revokeActivationCode = async (req, res, next) => {
  try {
    const item = await subscriptionService.revokeActivationCode(req.params.id);
    return sendSuccess(res, item, { message: 'Đã thu hồi mã kích hoạt' });
  } catch (error) {
    return next(error);
  }
};

exports.redeemActivationCode = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const result = await subscriptionService.redeemActivationCode(userId, req.body.code);
    return sendSuccess(res, result, { message: 'Kích hoạt gói Pro thành công' });
  } catch (error) {
    return next(error);
  }
};
