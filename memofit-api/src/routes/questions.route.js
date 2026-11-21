const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requireRole, STAFF_CONTENT } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  quizParamSchema,
  createQuestionSchema,
  updateQuestionSchema,
  createMultipleQuestionsSchema,
  moderateQuestionSchema
} = require("../validators/content.validators");
const {
  createMultipleQuestions,
  generateAiQuestions,
  generateStaticQuestions,
  getQuestions,
  createQuestion,
  getQuestion,
  updateQuestion,
  deleteQuestion,
  getQuizBySessionIdAndExamId,
  moderateQuestion
} = require("../controllers/questions.controller");

router.use(auth);

router.post("/multiple", requireRole(STAFF_CONTENT), validate({ body: createMultipleQuestionsSchema }), createMultipleQuestions);
router.post("/generate-ai", requireRole(STAFF_CONTENT), generateAiQuestions);
router.post("/generate-static", requireRole(STAFF_CONTENT), generateStaticQuestions);

router.put("/:id/moderate", requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: moderateQuestionSchema }), moderateQuestion);

router.get("/quizs/:exam_id/:session_id", validate({ params: quizParamSchema }), getQuizBySessionIdAndExamId);

router.route("/")
  .get(requireRole(STAFF_CONTENT), getQuestions)
  .post(requireRole(STAFF_CONTENT), validate({ body: createQuestionSchema }), createQuestion);

router.route("/:id")
  .get(requireRole(STAFF_CONTENT), validate({ params: idParamSchema }), getQuestion)
  .put(requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateQuestionSchema }), updateQuestion)
  .delete(requireRole(STAFF_CONTENT), validate({ params: idParamSchema }), deleteQuestion);

module.exports = router;
