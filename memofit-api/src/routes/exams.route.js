const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requireRole, STAFF_CONTENT } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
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
  submitExam
} = require("../controllers/exams.controller");

router.use(auth);

router.post("/:id/submit", validate({ params: idParamSchema, body: submitExamSchema }), submitExam);

router.route("/")
  .get(getExams)
  .post(requireRole(STAFF_CONTENT), validate({ body: createExamSchema }), createExam);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getExam)
  .put(requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateExamSchema }), updateExam)
  .delete(requireRole(STAFF_CONTENT), validate({ params: idParamSchema }), deleteExam);

module.exports = router;
