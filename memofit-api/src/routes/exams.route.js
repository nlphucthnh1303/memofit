const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac.middleware");
const { requireMenuAccess } = require("../services/subscriptionGuard.service");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  examSessionParamSchema,
  createExamSchema,
  updateExamSchema,
  submitExamSchema
} = require("../validators/content.validators");
const {
  getExams,
  getExam,
  createExam,
  updateExam,
  deleteExam,
  submitExam,
  getExamSessionReview
} = require("../controllers/exams.controller");

router.use(auth);

router.post("/:id/submit", requireMenuAccess("exam"), validate({ params: idParamSchema, body: submitExamSchema }), submitExam);
router.get("/:id/sessions/:sessionId", requireMenuAccess("exam"), validate({ params: examSessionParamSchema }), getExamSessionReview);

router.route("/")
  .get(requireMenuAccess("exam"), getExams)
  .post(requirePermission("EXAMS", "CREATE"), validate({ body: createExamSchema }), createExam);

router.route("/:id")
  .get(requireMenuAccess("exam"), validate({ params: idParamSchema }), getExam)
  .put(requirePermission("EXAMS", "UPDATE"), validate({ params: idParamSchema, body: updateExamSchema }), updateExam)
  .delete(requirePermission("EXAMS", "DELETE"), validate({ params: idParamSchema }), deleteExam);

module.exports = router;
