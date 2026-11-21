const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requireRole, STAFF_CONTENT } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  createExamQuestionSchema,
  updateExamQuestionSchema,
  createMultipleExamQuestionsSchema
} = require("../validators/content.validators");
const {
  getExamQuestions,
  getExamQuestion,
  createExamQuestion,
  updateExamQuestion,
  deleteExamQuestion,
  createMultipleExamQuestions
} = require("../controllers/exam_questions.controller");

router.use(auth);

router.post("/multiple", requireRole(STAFF_CONTENT), validate({ body: createMultipleExamQuestionsSchema }), createMultipleExamQuestions);

router.route("/")
  .get(getExamQuestions)
  .post(requireRole(STAFF_CONTENT), validate({ body: createExamQuestionSchema }), createExamQuestion);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getExamQuestion)
  .put(requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateExamQuestionSchema }), updateExamQuestion)
  .delete(requireRole(STAFF_CONTENT), validate({ params: idParamSchema }), deleteExamQuestion);

module.exports = router;
