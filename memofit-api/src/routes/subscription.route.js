const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createPlanSchema,
  updatePlanSchema,
  checkoutSchema
} = require('../validators/admin.validators');
const {
  getPlans,
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan,
  checkout,
  handleWebhook,
  getMyOrders,
  getMySubscription,
  getAdminActiveSubscriptions,
  getAdminOrders,
  triggerCronExpire
} = require('../controllers/subscription.controller');

router.get('/plans', getPlans);
router.post('/webhook', handleWebhook);

router.get('/plans/all', auth, requireRole(STAFF_ADMIN), getAllPlans);
router.post('/plans', auth, requireRole(STAFF_ADMIN), validate({ body: createPlanSchema }), createPlan);
router.put('/plans/:id', auth, requireRole(STAFF_ADMIN), validate({ params: idParamSchema, body: updatePlanSchema }), updatePlan);
router.delete('/plans/:id', auth, requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), deletePlan);

router.post('/checkout', auth, validate({ body: checkoutSchema }), checkout);
router.get('/orders/my', auth, getMyOrders);
router.get('/my', auth, getMySubscription);

router.get('/admin/active', auth, requireRole(STAFF_ADMIN), getAdminActiveSubscriptions);
router.get('/admin/orders', auth, requireRole(STAFF_ADMIN), getAdminOrders);
router.post('/admin/cron-expire', auth, requireRole(STAFF_ADMIN), triggerCronExpire);

module.exports = router;
