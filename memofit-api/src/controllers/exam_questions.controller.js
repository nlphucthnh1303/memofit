const examQuestionService = require('../services/examQuestion.service');
const { sendSuccess } = require('../utils/apiResponse');

exports.getExamQuestions = async (req, res) => {
  const { items, meta } = await examQuestionService.getExamQuestions(req.query);
  return sendSuccess(res, items, { meta, message: 'Lấy danh sách câu hỏi trong đề thi thành công' });
};

exports.getExamQuestion = async (req, res) => {
  const item = await examQuestionService.getExamQuestionById(req.params.id);
  return sendSuccess(res, item, { message: 'Lấy thông tin câu hỏi trong đề thi thành công' });
};

exports.createExamQuestion = async (req, res) => {
  const item = await examQuestionService.createExamQuestion(req.body);
  return sendSuccess(res, item, { status: 201, message: 'Tạo câu hỏi trong đề thi thành công' });
};

exports.createMultipleExamQuestions = async (req, res) => {
  const result = await examQuestionService.createMultipleExamQuestions(req.body);
  return sendSuccess(res, result, {
    status: 201,
    message: `Đã thêm thành công ${result.count} câu hỏi vào đề thi`
  });
};

exports.updateExamQuestion = async (req, res) => {
  const updated = await examQuestionService.updateExamQuestion(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật câu hỏi trong đề thi thành công' });
};

exports.deleteExamQuestion = async (req, res) => {
  const deleted = await examQuestionService.deleteExamQuestion(req.params.id);
  return sendSuccess(res, deleted, { message: 'Xóa câu hỏi trong đề thi thành công' });
};
