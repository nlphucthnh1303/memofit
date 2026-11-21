const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_ADMIN, ROLES } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createRoleSchema,
  updateRolePermissionsSchema
} = require('../validators/admin.validators');
const {
  getRoles,
  getRole,
  createRole,
  updateRolePermissions
} = require('../controllers/rbac.controller');

router.use(auth);

router.get('/roles', requireRole(STAFF_ADMIN), getRoles);
router.get('/roles/:id', requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), getRole);
router.post('/roles', requireRole(ROLES.SUPER_ADMIN), validate({ body: createRoleSchema }), createRole);
router.put('/roles/:id/permissions', requireRole(ROLES.SUPER_ADMIN), validate({ params: idParamSchema, body: updateRolePermissionsSchema }), updateRolePermissions);

module.exports = router;
