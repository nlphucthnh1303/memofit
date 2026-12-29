const questionBankService = require('../services/questionBank.service');
const { sendSuccess } = require('../utils/apiResponse');
const { isStaffContent } = require('../utils/requestContext');

exports.getQuestions = async (req, res) => {
  const { questions, meta } = await questionBankService.getQuestions(req.query);
  return sendSuccess(res, questions, { meta, message: 'Lấy danh sách câu hỏi thành công' });
};

exports.getQuestion = async (req, res) => {
  const question = await questionBankService.getQuestionById(req.params.id);
  return sendSuccess(res, question, { message: 'Lấy thông tin câu hỏi thành công' });
};

exports.createQuestion = async (req, res) => {
  const question = await questionBankService.createQuestion(req.body, isStaffContent(req.user));
  return sendSuccess(res, question, { status: 201, message: 'Tạo câu hỏi thành công' });
};

exports.createMultipleQuestions = async (req, res) => {
  const created = await questionBankService.createMultipleQuestions(req.body, isStaffContent(req.user));
  return sendSuccess(res, created, { status: 201, message: 'Tạo danh sách câu hỏi thành công' });
};

exports.updateQuestion = async (req, res) => {
  const updated = await questionBankService.updateQuestion(req.params.id, req.body, isStaffContent(req.user));
  return sendSuccess(res, updated, { message: 'Cập nhật câu hỏi thành công' });
};

exports.deleteQuestion = async (req, res) => {
  const deleted = await questionBankService.deleteQuestion(req.params.id);
  return sendSuccess(res, deleted, { message: 'Xóa câu hỏi thành công' });
};

exports.moderateQuestion = async (req, res) => {
  const updated = await questionBankService.moderateQuestion(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật trạng thái duyệt câu hỏi thành công' });
};
