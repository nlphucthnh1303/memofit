const writingService = require('../services/writing.service');
const { STAFF_CONTENT } = require('../middleware/rbac.middleware');
const { sendSuccess } = require('../utils/apiResponse');

const resolveUserId = (req) => Number(req.user?.userId || req.user?.id);
const isStaffUser = (req) => Boolean(req.user && STAFF_CONTENT.includes(req.user.role));

exports.getPrompts = async (req, res, next) => {
  try {
    const prompts = await writingService.listPrompts(req.query, resolveUserId(req), isStaffUser(req));
    return sendSuccess(res, prompts, {
      message: 'Lấy danh sách đề bài luyện viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.getPromptById = async (req, res, next) => {
  try {
    const prompt = await writingService.getPromptById(req.params.id, resolveUserId(req), isStaffUser(req));
    return sendSuccess(res, prompt, {
      message: 'Lấy chi tiết đề bài luyện viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.createPrompt = async (req, res, next) => {
  try {
    const created = await writingService.createPrompt(req.body);
    return sendSuccess(res, created, {
      status: 201,
      message: 'Tạo đề bài luyện viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.updatePrompt = async (req, res, next) => {
  try {
    const updated = await writingService.updatePrompt(req.params.id, req.body);
    return sendSuccess(res, updated, {
      message: 'Cập nhật đề bài luyện viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.deletePrompt = async (req, res, next) => {
  try {
    const result = await writingService.deletePrompt(req.params.id);
    return sendSuccess(res, result, {
      message: 'Đã xóa đề bài luyện viết'
    });
  } catch (error) {
    return next(error);
  }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const { items, meta } = await writingService.listSubmissions(resolveUserId(req), req.query);
    return sendSuccess(res, items, {
      meta,
      message: 'Lấy lịch sử bài viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.getSubmissionById = async (req, res, next) => {
  try {
    const submission = await writingService.getSubmissionById(resolveUserId(req), req.params.id);
    return sendSuccess(res, submission, {
      message: 'Lấy chi tiết bài viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.createSubmission = async (req, res, next) => {
  try {
    const created = await writingService.createSubmission(resolveUserId(req), req.body);
    return sendSuccess(res, created, {
      status: 201,
      message: created.status === 'DRAFT' ? 'Lưu bản nháp thành công' : 'Chấm bài viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.evaluateSubmission = async (req, res, next) => {
  try {
    const updated = await writingService.evaluateSubmission(resolveUserId(req), req.params.id, req.body);
    return sendSuccess(res, updated, {
      message: 'Chấm bài viết thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteSubmission = async (req, res, next) => {
  try {
    const result = await writingService.deleteSubmission(resolveUserId(req), req.params.id);
    return sendSuccess(res, result, {
      message: 'Đã xóa bài viết'
    });
  } catch (error) {
    return next(error);
  }
};
