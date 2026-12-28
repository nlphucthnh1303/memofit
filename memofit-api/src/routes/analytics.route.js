const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const { recordActivitySchema } = require('../validators/admin.validators');
const {
  getStreak,
  getHeatmap,
  recordActivity,
  getExecutiveOverview,
  getExecutiveSeries
} = require('../controllers/analytics.controller');

router.get('/streak', auth, getStreak);
router.get('/heatmap', auth, getHeatmap);
router.post('/record', auth, validate({ body: recordActivitySchema }), recordActivity);
router.get('/executive', auth, requirePermission('ANALYTICS', 'READ'), getExecutiveOverview);
router.get('/executive-series', auth, requirePermission('ANALYTICS', 'READ'), getExecutiveSeries);

module.exports = router;
