const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac.middleware');
const validate = require('../middleware/validate');
const {
  idParamSchema,
  createQuestionSchema,
  updateQuestionSchema,
  createMultipleQuestionsSchema,
  moderateQuestionSchema
} = require('../validators/content.validators');
const {
  createMultipleQuestions,
  getQuestions,
  createQuestion,
  getQuestion,
  updateQuestion,
  deleteQuestion,
  moderateQuestion
} = require('../controllers/questions.controller');

router.use(auth);

router.post('/multiple', requirePermission('QUESTIONS', 'CREATE'), validate({ body: createMultipleQuestionsSchema }), createMultipleQuestions);
router.put('/:id/moderate', requirePermission('QUESTIONS', 'APPROVE'), validate({ params: idParamSchema, body: moderateQuestionSchema }), moderateQuestion);

router.route('/')
  .get(requirePermission('QUESTIONS', 'READ'), getQuestions)
  .post(requirePermission('QUESTIONS', 'CREATE'), validate({ body: createQuestionSchema }), createQuestion);

router.route('/:id')
  .get(requirePermission('QUESTIONS', 'READ'), validate({ params: idParamSchema }), getQuestion)
  .put(requirePermission('QUESTIONS', 'UPDATE'), validate({ params: idParamSchema, body: updateQuestionSchema }), updateQuestion)
  .delete(requirePermission('QUESTIONS', 'DELETE'), validate({ params: idParamSchema }), deleteQuestion);

module.exports = router;
