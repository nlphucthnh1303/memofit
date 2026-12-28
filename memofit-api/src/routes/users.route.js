const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createUserSchema,
  updateUserSchema,
  updateStudyGoalsSchema,
  updateProfileSchema,
  changePasswordSchema
} = require('../validators/admin.validators');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  sendUserPasswordReset,
  resetUserData,
  getProfile,
  updateProfile,
  changePassword,
  getStudyGoals,
  updateStudyGoals
} = require('../controllers/users.controller');

router.use(auth);

router.get('/me', getProfile);
router.put('/me', validate({ body: updateProfileSchema }), updateProfile);
router.put('/me/password', validate({ body: changePasswordSchema }), changePassword);
router.get('/me/study-goals', getStudyGoals);
router.put('/me/study-goals', validate({ body: updateStudyGoalsSchema }), updateStudyGoals);
router.post('/reset-data', resetUserData);

router.route('/')
  .get(requirePermission('USERS', 'READ'), getUsers)
  .post(requirePermission('USERS', 'CREATE'), validate({ body: createUserSchema }), createUser);

router.route('/:id')
  .get(requirePermission('USERS', 'READ'), validate({ params: idParamSchema }), getUser)
  .put(requirePermission('USERS', 'UPDATE'), validate({ params: idParamSchema, body: updateUserSchema }), updateUser)
  .delete(requirePermission('USERS', 'DELETE'), validate({ params: idParamSchema }), deleteUser);

router.post('/:id/password-reset', requirePermission('USERS', 'UPDATE'), validate({ params: idParamSchema }), sendUserPasswordReset);

module.exports = router;
