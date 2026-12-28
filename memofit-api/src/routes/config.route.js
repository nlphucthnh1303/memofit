const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, requirePermission, ROLES } = require('../middleware/rbac.middleware');
const {
  configKeyParamSchema,
  updateConfigSchema,
  createIntegrationSchema,
  updateIntegrationSchema
} = require('../validators/admin.validators');
const {
  getConfigs,
  getConfigByKey,
  updateConfig,
  deleteConfig,
  getIntegrations,
  createIntegration,
  updateIntegration,
  deleteIntegration
} = require('../controllers/config.controller');

router.use(auth);

router.get('/integrations', requirePermission('SYSTEM', 'READ'), getIntegrations);
router.post('/integrations', requirePermission('SYSTEM', 'UPDATE'), validate({ body: createIntegrationSchema }), createIntegration);
router.put('/integrations/:configKey', requirePermission('SYSTEM', 'UPDATE'), validate({ params: configKeyParamSchema, body: updateIntegrationSchema }), updateIntegration);
router.delete('/integrations/:configKey', requireRole(ROLES.SUPER_ADMIN), validate({ params: configKeyParamSchema }), deleteIntegration);

router.get('/', getConfigs);
router.get('/:configKey', requirePermission('SYSTEM', 'READ'), validate({ params: configKeyParamSchema }), getConfigByKey);
router.put('/:configKey', requirePermission('SYSTEM', 'UPDATE'), validate({ params: configKeyParamSchema, body: updateConfigSchema }), updateConfig);
router.delete('/:configKey', requireRole(ROLES.SUPER_ADMIN), validate({ params: configKeyParamSchema }), deleteConfig);

module.exports = router;
