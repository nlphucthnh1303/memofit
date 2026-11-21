const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const { recordActivitySchema } = require('../validators/admin.validators');
const {
  getStreak,
  getHeatmap,
  recordActivity,
  getExecutiveOverview
} = require('../controllers/analytics.controller');

router.get('/streak', auth, getStreak);
router.get('/heatmap', auth, getHeatmap);
router.post('/record', auth, validate({ body: recordActivitySchema }), recordActivity);
router.get('/executive', auth, requireRole(STAFF_ADMIN), getExecutiveOverview);

module.exports = router;
