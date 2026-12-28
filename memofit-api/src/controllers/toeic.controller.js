const toeicService = require('../services/toeic.service');
const errorAdaptive = require('../services/errorAdaptive.service');
const learnerDashboard = require('../services/learnerDashboard.service');
const subscriptionGuard = require('../services/subscriptionGuard.service');
const { STAFF_CONTENT } = require('../middleware/rbac.middleware');
const { sendSuccess } = require('../utils/apiResponse');

const resolveUserId = (req) => Number(req.user?.userId || req.user?.id || 0);
const isStaffUser = (req) => Boolean(req.user && STAFF_CONTENT.includes(req.user.role));

exports.getAccessContext = async (req, res, next) => {
  try {
    const context = await subscriptionGuard.getUserAccessContext(resolveUserId(req));
    return sendSuccess(res, context);
  } catch (error) {
    return next(error);
  }
};

exports.getLearnerDashboard = async (req, res, next) => {
  try {
    const data = await learnerDashboard.getLearnerDashboard(resolveUserId(req));
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

exports.getFoundationModules = async (req, res, next) => {
  try {
    const data = await toeicService.getFoundationModules(
      resolveUserId(req),
      isStaffUser(req),
      req.query?.cefrLevel || req.query?.cefr_level || null
    );
    return sendSuccess(res, data, { message: 'Lấy nội dung nền tảng TOEIC thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.getFoundationLessonDetail = async (req, res, next) => {
  try {
    const data = await toeicService.getFoundationLessonById(resolveUserId(req), req.params.id, isStaffUser(req));
    return sendSuccess(res, data, { message: 'Lấy chi tiết bài học từ vựng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.createFoundationUnit = async (req, res, next) => {
  try {
    const created = await toeicService.createFoundationUnit(req.body);
    return sendSuccess(res, created, { status: 201, message: 'Tạo Unit nền tảng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.updateFoundationUnit = async (req, res, next) => {
  try {
    const updated = await toeicService.updateFoundationUnit(req.params.id, req.body);
    return sendSuccess(res, updated, { message: 'Cập nhật Unit nền tảng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.deleteFoundationUnit = async (req, res, next) => {
  try {
    const deleted = await toeicService.deleteFoundationUnit(req.params.id);
    return sendSuccess(res, deleted, { message: 'Đã xóa Unit nền tảng' });
  } catch (error) {
    return next(error);
  }
};

exports.assignUnitVocabularies = async (req, res, next) => {
  try {
    const result = await toeicService.assignVocabulariesToUnit(req.params.id, req.body);
    return sendSuccess(res, result, { message: 'Đã gán từ vựng vào Unit' });
  } catch (error) {
    return next(error);
  }
};

exports.updateCefrLevelMeta = async (req, res, next) => {
  try {
    const updated = await toeicService.updateCefrLevelMeta(req.params.level, req.body);
    return sendSuccess(res, updated, { message: 'Cập nhật cấp độ CEFR thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.createFoundationLesson = async (req, res, next) => {
  try {
    const created = await toeicService.createFoundationLesson(req.body);
    return sendSuccess(res, created, { status: 201, message: 'Tạo Lesson nền tảng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.updateFoundationLesson = async (req, res, next) => {
  try {
    const updated = await toeicService.updateFoundationLesson(req.params.id, req.body);
    return sendSuccess(res, updated, { message: 'Cập nhật Lesson nền tảng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.deleteFoundationLesson = async (req, res, next) => {
  try {
    const deleted = await toeicService.deleteFoundationLesson(req.params.id);
    return sendSuccess(res, deleted, { message: 'Đã xóa Lesson nền tảng' });
  } catch (error) {
    return next(error);
  }
};

exports.updateFoundationTopic = async (req, res, next) => {
  try {
    const updated = await toeicService.updateFoundationTopic(req.params.id, req.body);
    return sendSuccess(res, updated, { message: 'Cập nhật chủ đề nền tảng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.listPracticeExercises = async (req, res, next) => {
  try {
    const data = await toeicService.listPracticeExercises(resolveUserId(req), req.query, isStaffUser(req));
    return sendSuccess(res, data, { message: 'Lấy danh sách bài tập TOEIC thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.submitPracticeExercise = async (req, res, next) => {
  try {
    const result = await toeicService.submitPracticeExercise(resolveUserId(req), req.params.id, req.body);
    return sendSuccess(res, result, { message: 'Đã chấm bài tập thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.listSpeakingPrompts = async (req, res, next) => {
  try {
    const data = await toeicService.listSpeakingPrompts(resolveUserId(req), req.query, isStaffUser(req));
    return sendSuccess(res, data, { message: 'Lấy danh sách đề luyện nói thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.getSpeakingPromptById = async (req, res, next) => {
  try {
    const data = await toeicService.getSpeakingPromptById(resolveUserId(req), req.params.id, isStaffUser(req));
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

exports.createSpeakingPrompt = async (req, res, next) => {
  try {
    const created = await toeicService.createSpeakingPrompt(req.body);
    return sendSuccess(res, created, { status: 201, message: 'Tạo đề luyện nói thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.updateSpeakingPrompt = async (req, res, next) => {
  try {
    const updated = await toeicService.updateSpeakingPrompt(req.params.id, req.body);
    return sendSuccess(res, updated, { message: 'Cập nhật đề luyện nói thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.deleteSpeakingPrompt = async (req, res, next) => {
  try {
    const deleted = await toeicService.deleteSpeakingPrompt(req.params.id);
    return sendSuccess(res, deleted, { message: 'Đã xóa đề luyện nói' });
  } catch (error) {
    return next(error);
  }
};

exports.submitSpeakingAttempt = async (req, res, next) => {
  try {
    const result = await toeicService.submitSpeakingAttempt(resolveUserId(req), req.body);
    return sendSuccess(res, result, { status: 201, message: 'Chấm bài luyện nói thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.listSpeakingSubmissions = async (req, res, next) => {
  try {
    const items = await toeicService.listSpeakingSubmissions(resolveUserId(req));
    return sendSuccess(res, items);
  } catch (error) {
    return next(error);
  }
};

exports.getAdaptiveOverview = async (req, res, next) => {
  try {
    const overview = await errorAdaptive.getAdaptiveOverview(resolveUserId(req));
    return sendSuccess(res, overview);
  } catch (error) {
    return next(error);
  }
};

exports.getAdaptiveDrills = async (req, res, next) => {
  try {
    const drills = await errorAdaptive.getAdaptiveDrillQuestions(resolveUserId(req));
    return sendSuccess(res, drills);
  } catch (error) {
    return next(error);
  }
};

exports.generateAdaptiveDrill = async (req, res, next) => {
  try {
    const drills = await toeicService.generateAdaptiveDrill(resolveUserId(req), req.body?.count);
    return sendSuccess(res, drills);
  } catch (error) {
    return next(error);
  }
};

exports.resolveErrorLog = async (req, res, next) => {
  try {
    const resolved = await errorAdaptive.resolveErrorLog(resolveUserId(req), req.params.id);
    return sendSuccess(res, resolved, { message: 'Đã đánh dấu khắc phục lỗi sai' });
  } catch (error) {
    return next(error);
  }
};

exports.listReferenceTemplates = async (req, res, next) => {
  try {
    const templates = await toeicService.listReferenceTemplates(req.query);
    return sendSuccess(res, templates);
  } catch (error) {
    return next(error);
  }
};

exports.generateIsomorphicDrafts = async (req, res, next) => {
  try {
    const drafts = await toeicService.generateIsomorphicDrafts(req.params.id, req.body);
    return sendSuccess(res, drafts, {
      status: 201,
      message: `Đã sinh ${drafts.length} câu hỏi đồng dạng chờ Admin kiểm duyệt`
    });
  } catch (error) {
    return next(error);
  }
};

exports.importReferenceTemplates = async (req, res, next) => {
  try {
    const result = await toeicService.importReferenceTemplates(req.file);
    return sendSuccess(res, result, {
      status: 201,
      message: `Đã nhập ${result.importedCount} câu hỏi mẫu chuẩn`
    });
  } catch (error) {
    return next(error);
  }
};
