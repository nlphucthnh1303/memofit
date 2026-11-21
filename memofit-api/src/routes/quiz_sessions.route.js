const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createQuizSessionSchema,
  updateQuizSessionSchema,
  updateTimeEndQuizSessionSchema
} = require('../validators/admin.validators');
const {
  getQuizSessions,
  getQuizSession,
  createQuizSession,
  updateQuizSession,
  deleteQuizSession,
  updateTimeEndQuizSession
} = require('../controllers/quiz_sessions.controller');

router.use(auth);

router.put('/time-end/:id', validate({ params: idParamSchema, body: updateTimeEndQuizSessionSchema }), updateTimeEndQuizSession);

router.route('/')
  .get(requireRole(STAFF_ADMIN), getQuizSessions)
  .post(validate({ body: createQuizSessionSchema }), createQuizSession);

router.route('/:id')
  .get(validate({ params: idParamSchema }), getQuizSession)
  .put(requireRole(STAFF_ADMIN), validate({ params: idParamSchema, body: updateQuizSessionSchema }), updateQuizSession)
  .delete(requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), deleteQuizSession);

module.exports = router;
