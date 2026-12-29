const writingService = require('../services/writing.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId, isStaffContent } = require('../utils/requestContext');

const isStaffUser = (req) => isStaffContent(req.user);

exports.getPrompts = async (req, res) => {
  const prompts = await writingService.listPrompts(req.query, resolveUserId(req), isStaffUser(req));
  return sendSuccess(res, prompts, { message: 'Lấy danh sách đề bài luyện viết thành công' });
};

exports.getPromptById = async (req, res) => {
  const prompt = await writingService.getPromptById(req.params.id, resolveUserId(req), isStaffUser(req));
  return sendSuccess(res, prompt, { message: 'Lấy chi tiết đề bài luyện viết thành công' });
};

exports.createPrompt = async (req, res) => {
  const created = await writingService.createPrompt(req.body);
  return sendSuccess(res, created, { status: 201, message: 'Tạo đề bài luyện viết thành công' });
};

exports.updatePrompt = async (req, res) => {
  const updated = await writingService.updatePrompt(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật đề bài luyện viết thành công' });
};

exports.deletePrompt = async (req, res) => {
  const result = await writingService.deletePrompt(req.params.id);
  return sendSuccess(res, result, { message: 'Đã xóa đề bài luyện viết' });
};

exports.getSubmissions = async (req, res) => {
  const { items, meta } = await writingService.listSubmissions(resolveUserId(req), req.query);
  return sendSuccess(res, items, { meta });
};

exports.getSubmissionById = async (req, res) => {
  const submission = await writingService.getSubmissionById(resolveUserId(req), req.params.id);
  return sendSuccess(res, submission);
};

exports.createSubmission = async (req, res) => {
  const created = await writingService.createSubmission(resolveUserId(req), req.body);
  const message =
    req.body.mode === 'DRAFT'
      ? 'Đã lưu nháp đoạn văn thành công'
      : 'Đã chấm điểm và phân tích đoạn văn bằng AI';
  return sendSuccess(res, created, { status: 201, message });
};

exports.evaluateSubmission = async (req, res) => {
  const updated = await writingService.evaluateSubmission(resolveUserId(req), req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Đã chấm điểm và phân tích lại đoạn văn bằng AI' });
};

exports.deleteSubmission = async (req, res) => {
  const result = await writingService.deleteSubmission(resolveUserId(req), req.params.id);
  return sendSuccess(res, result, { message: 'Đã xóa bài viết' });
};
