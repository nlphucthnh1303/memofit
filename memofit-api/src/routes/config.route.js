const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_ADMIN, ROLES } = require('../middleware/rbac.middleware');
const {
  configKeyParamSchema,
  updateConfigSchema
} = require('../validators/admin.validators');
const {
  getConfigs,
  getConfigByKey,
  updateConfig,
  deleteConfig
} = require('../controllers/config.controller');

router.use(auth);

router.get('/', getConfigs);
router.get('/:configKey', requireRole(STAFF_ADMIN), validate({ params: configKeyParamSchema }), getConfigByKey);
router.put('/:configKey', requireRole(STAFF_ADMIN), validate({ params: configKeyParamSchema, body: updateConfigSchema }), updateConfig);
router.delete('/:configKey', requireRole(ROLES.SUPER_ADMIN), validate({ params: configKeyParamSchema }), deleteConfig);

module.exports = router;
