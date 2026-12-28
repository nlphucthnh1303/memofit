const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission, requireStaff } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createRoleSchema,
  updateRoleSchema,
  updateRolePermissionsSchema
} = require('../validators/admin.validators');
const {
  getCatalog,
  getMyPermissions,
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  updateRolePermissions,
  updatePlanEntitlements,
  updateFeatureState,
  createAccountOverride,
  deleteAccountOverride
} = require('../controllers/rbac.controller');

router.use(auth);

router.get('/my-permissions', requireStaff, getMyPermissions);
router.get('/catalog', requirePermission('RBAC', 'READ'), getCatalog);
router.get('/roles', requirePermission('RBAC', 'READ'), getRoles);
router.get('/roles/:id', requirePermission('RBAC', 'READ'), validate({ params: idParamSchema }), getRole);
router.post('/roles', requirePermission('RBAC', 'CREATE'), validate({ body: createRoleSchema }), createRole);
router.put('/roles/:id', requirePermission('RBAC', 'UPDATE'), validate({ params: idParamSchema, body: updateRoleSchema }), updateRole);
router.delete('/roles/:id', requirePermission('RBAC', 'DELETE'), validate({ params: idParamSchema }), deleteRole);
router.put('/roles/:id/permissions', requirePermission('RBAC', 'UPDATE'), validate({ params: idParamSchema, body: updateRolePermissionsSchema }), updateRolePermissions);

router.put('/plan-entitlements/:planCode', requirePermission('RBAC', 'UPDATE'), updatePlanEntitlements);
router.put('/features/:featureCode', requirePermission('RBAC', 'UPDATE'), updateFeatureState);
router.post('/accounts/:userId/overrides', requirePermission('RBAC', 'UPDATE'), createAccountOverride);
router.delete('/accounts/:userId/overrides/:overrideId', requirePermission('RBAC', 'UPDATE'), deleteAccountOverride);

module.exports = router;
