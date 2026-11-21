const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_ADMIN } = require('../middleware/rbac.middleware');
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
  .get(requireRole(STAFF_ADMIN), getUsers)
  .post(requireRole(STAFF_ADMIN), validate({ body: createUserSchema }), createUser);

router.route('/:id')
  .get(requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), getUser)
  .put(requireRole(STAFF_ADMIN), validate({ params: idParamSchema, body: updateUserSchema }), updateUser)
  .delete(requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), deleteUser);

module.exports = router;
