const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createPlanSchema,
  updatePlanSchema,
  checkoutSchema,
  adminActivatePlanSchema,
  createActivationCodeSchema,
  redeemActivationCodeSchema
} = require('../validators/admin.validators');
const {
  getPlans,
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan,
  checkout,
  verifySession,
  handleWebhook,
  getMyOrders,
  getMySubscription,
  getAdminActiveSubscriptions,
  getAdminSubscriptionsByStatus,
  extendSubscription,
  cancelSubscription,
  getAdminOrders,
  triggerCronExpire,
  adminActivatePlan,
  adminApproveOrder,
  adminReconcileOrder,
  listActivationCodes,
  createActivationCode,
  revokeActivationCode,
  redeemActivationCode
} = require('../controllers/subscription.controller');

router.get('/plans', getPlans);
router.post('/webhook', handleWebhook);

router.get('/plans/all', auth, requirePermission('BILLING', 'READ'), getAllPlans);
router.post('/plans', auth, requirePermission('BILLING', 'CREATE'), validate({ body: createPlanSchema }), createPlan);
router.put('/plans/:id', auth, requirePermission('BILLING', 'UPDATE'), validate({ params: idParamSchema, body: updatePlanSchema }), updatePlan);
router.delete('/plans/:id', auth, requirePermission('BILLING', 'DELETE'), validate({ params: idParamSchema }), deletePlan);

router.post('/checkout', auth, validate({ body: checkoutSchema }), checkout);
router.post('/verify-session', auth, verifySession);
router.post('/redeem', auth, validate({ body: redeemActivationCodeSchema }), redeemActivationCode);
router.get('/orders/my', auth, getMyOrders);
router.get('/my', auth, getMySubscription);

router.get('/admin/active', auth, requirePermission('BILLING', 'READ'), getAdminActiveSubscriptions);
router.get('/admin/subscriptions', auth, requirePermission('BILLING', 'READ'), getAdminSubscriptionsByStatus);
router.post('/admin/subscriptions/:id/extend', auth, requirePermission('BILLING', 'UPDATE'), validate({ params: idParamSchema }), extendSubscription);
router.post('/admin/subscriptions/:id/cancel', auth, requirePermission('BILLING', 'UPDATE'), validate({ params: idParamSchema }), cancelSubscription);
router.post('/admin/activate', auth, requirePermission('BILLING', 'CREATE'), validate({ body: adminActivatePlanSchema }), adminActivatePlan);
router.get('/admin/orders', auth, requirePermission('ORDERS', 'READ'), getAdminOrders);
router.post('/admin/orders/:id/approve', auth, requirePermission('ORDERS', 'UPDATE'), validate({ params: idParamSchema }), adminApproveOrder);
router.post('/admin/orders/:id/reconcile', auth, requirePermission('ORDERS', 'UPDATE'), validate({ params: idParamSchema }), adminReconcileOrder);
router.get('/admin/activation-codes', auth, requirePermission('BILLING', 'READ'), listActivationCodes);
router.post('/admin/activation-codes', auth, requirePermission('BILLING', 'CREATE'), validate({ body: createActivationCodeSchema }), createActivationCode);
router.post('/admin/activation-codes/:id/revoke', auth, requirePermission('BILLING', 'UPDATE'), validate({ params: idParamSchema }), revokeActivationCode);
router.post('/admin/cron-expire', auth, requirePermission('BILLING', 'UPDATE'), triggerCronExpire);

module.exports = router;
