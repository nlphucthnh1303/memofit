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
    const result = await subscriptionService.handlePayOSWebhook(req.body);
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
