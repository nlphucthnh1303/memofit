const examService = require('../services/exam.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId, isStaffContent } = require('../utils/requestContext');

exports.getExams = async (req, res) => {
  const { items, meta } = await examService.getExams(req.query, isStaffContent(req.user), resolveUserId(req));
  return sendSuccess(res, items, { meta, message: 'Lấy danh sách đề thi thành công' });
};

exports.getExam = async (req, res) => {
  const exam = await examService.getExamById(req.params.id, resolveUserId(req), isStaffContent(req.user));
  return sendSuccess(res, exam, { message: 'Lấy thông tin đề thi thành công' });
};

exports.createExam = async (req, res) => {
  const exam = await examService.createExam(req.body);
  return sendSuccess(res, exam, { status: 201, message: 'Tạo đề thi thành công' });
};

exports.updateExam = async (req, res) => {
  const updated = await examService.updateExam(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật đề thi thành công' });
};

exports.deleteExam = async (req, res) => {
  const deleted = await examService.deleteExam(req.params.id);
  return sendSuccess(res, deleted, { message: 'Xóa đề thi thành công' });
};

exports.submitExam = async (req, res) => {
  const result = await examService.submitExam(
    req.params.id,
    resolveUserId(req),
    req.body.answers,
    isStaffContent(req.user),
    req.body.time_spent_seconds
  );
  return sendSuccess(res, result, { message: 'Chấm điểm bài thi thành công' });
};

exports.getExamSessionReview = async (req, res) => {
  const review = await examService.getExamSessionReview(
    req.params.id,
    req.params.sessionId,
    resolveUserId(req),
    isStaffContent(req.user)
  );
  return sendSuccess(res, review, { message: 'Lấy chi tiết kết quả bài thi thành công' });
};
