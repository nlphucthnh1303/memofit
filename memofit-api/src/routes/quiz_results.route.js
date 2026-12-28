const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createQuizResultSchema,
  updateQuizResultSchema
} = require('../validators/admin.validators');
const {
  getQuizResults,
  getQuizResult,
  createQuizResult,
  updateQuizResult,
  deleteQuizResult
} = require('../controllers/quiz_results.controller');

router.use(auth);

router.route('/')
  .get(requirePermission('USERS', 'READ'), getQuizResults)
  .post(validate({ body: createQuizResultSchema }), createQuizResult);

router.route('/:id')
  .get(validate({ params: idParamSchema }), getQuizResult)
  .put(requirePermission('USERS', 'UPDATE'), validate({ params: idParamSchema, body: updateQuizResultSchema }), updateQuizResult)
  .delete(requirePermission('USERS', 'DELETE'), validate({ params: idParamSchema }), deleteQuizResult);

module.exports = router;
