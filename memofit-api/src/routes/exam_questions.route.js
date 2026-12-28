const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac.middleware");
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

router.post("/multiple", requirePermission("EXAMS", "CREATE"), validate({ body: createMultipleExamQuestionsSchema }), createMultipleExamQuestions);

router.route("/")
  .get(getExamQuestions)
  .post(requirePermission("EXAMS", "CREATE"), validate({ body: createExamQuestionSchema }), createExamQuestion);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getExamQuestion)
  .put(requirePermission("EXAMS", "UPDATE"), validate({ params: idParamSchema, body: updateExamQuestionSchema }), updateExamQuestion)
  .delete(requirePermission("EXAMS", "DELETE"), validate({ params: idParamSchema }), deleteExamQuestion);

module.exports = router;
