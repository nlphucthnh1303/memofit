const toeicService = require('../services/toeic.service');
const errorAdaptive = require('../services/errorAdaptive.service');
const learnerDashboard = require('../services/learnerDashboard.service');
const subscriptionGuard = require('../services/subscriptionGuard.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId, isStaffContent } = require('../utils/requestContext');

const isStaffUser = (req) => isStaffContent(req.user);

exports.getAccessContext = async (req, res) => {
  const context = await subscriptionGuard.getUserAccessContext(resolveUserId(req));
  return sendSuccess(res, context);
};

exports.getLearnerDashboard = async (req, res) => {
  const data = await learnerDashboard.getLearnerDashboard(resolveUserId(req));
  return sendSuccess(res, data);
};

exports.getFoundationModules = async (req, res) => {
  const data = await toeicService.getFoundationModules(
    resolveUserId(req),
    isStaffUser(req),
    req.query?.cefrLevel || req.query?.cefr_level || null
  );
  return sendSuccess(res, data, { message: 'Lấy nội dung nền tảng TOEIC thành công' });
};

exports.getFoundationLessonDetail = async (req, res) => {
  const data = await toeicService.getFoundationLessonById(resolveUserId(req), req.params.id, isStaffUser(req));
  return sendSuccess(res, data, { message: 'Lấy chi tiết bài học từ vựng thành công' });
};

exports.createFoundationUnit = async (req, res) => {
  const created = await toeicService.createFoundationUnit(req.body);
  return sendSuccess(res, created, { status: 201, message: 'Tạo Unit nền tảng thành công' });
};

exports.updateFoundationUnit = async (req, res) => {
  const updated = await toeicService.updateFoundationUnit(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật Unit nền tảng thành công' });
};

exports.deleteFoundationUnit = async (req, res) => {
  const deleted = await toeicService.deleteFoundationUnit(req.params.id);
  return sendSuccess(res, deleted, { message: 'Đã xóa Unit nền tảng' });
};

exports.assignUnitVocabularies = async (req, res) => {
  const result = await toeicService.assignVocabulariesToUnit(req.params.id, req.body);
  return sendSuccess(res, result, { message: 'Đã gán từ vựng vào Unit' });
};

exports.updateCefrLevelMeta = async (req, res) => {
  const updated = await toeicService.updateCefrLevelMeta(req.params.level, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật cấp độ CEFR thành công' });
};

exports.createFoundationLesson = async (req, res) => {
  const created = await toeicService.createFoundationLesson(req.body);
  return sendSuccess(res, created, { status: 201, message: 'Tạo Lesson nền tảng thành công' });
};

exports.updateFoundationLesson = async (req, res) => {
  const updated = await toeicService.updateFoundationLesson(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật Lesson nền tảng thành công' });
};

exports.deleteFoundationLesson = async (req, res) => {
  const deleted = await toeicService.deleteFoundationLesson(req.params.id);
  return sendSuccess(res, deleted, { message: 'Đã xóa Lesson nền tảng' });
};

exports.updateFoundationTopic = async (req, res) => {
  const updated = await toeicService.updateFoundationTopic(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật chủ đề nền tảng thành công' });
};

exports.listPracticeExercises = async (req, res) => {
  const data = await toeicService.listPracticeExercises(resolveUserId(req), req.query, isStaffUser(req));
  return sendSuccess(res, data, { message: 'Lấy danh sách bài tập TOEIC thành công' });
};

exports.submitPracticeExercise = async (req, res) => {
  const result = await toeicService.submitPracticeExercise(resolveUserId(req), req.params.id, req.body);
  return sendSuccess(res, result, { message: 'Đã chấm bài tập thành công' });
};

exports.listSpeakingPrompts = async (req, res) => {
  const data = await toeicService.listSpeakingPrompts(resolveUserId(req), req.query, isStaffUser(req));
  return sendSuccess(res, data, { message: 'Lấy danh sách đề luyện nói thành công' });
};

exports.getSpeakingPromptById = async (req, res) => {
  const data = await toeicService.getSpeakingPromptById(resolveUserId(req), req.params.id, isStaffUser(req));
  return sendSuccess(res, data);
};

exports.createSpeakingPrompt = async (req, res) => {
  const created = await toeicService.createSpeakingPrompt(req.body);
  return sendSuccess(res, created, { status: 201, message: 'Tạo đề luyện nói thành công' });
};

exports.updateSpeakingPrompt = async (req, res) => {
  const updated = await toeicService.updateSpeakingPrompt(req.params.id, req.body);
  return sendSuccess(res, updated, { message: 'Cập nhật đề luyện nói thành công' });
};

exports.deleteSpeakingPrompt = async (req, res) => {
  const deleted = await toeicService.deleteSpeakingPrompt(req.params.id);
  return sendSuccess(res, deleted, { message: 'Đã xóa đề luyện nói' });
};

exports.submitSpeakingAttempt = async (req, res) => {
  const result = await toeicService.submitSpeakingAttempt(resolveUserId(req), req.body);
  return sendSuccess(res, result, { status: 201, message: 'Chấm bài luyện nói thành công' });
};

exports.listSpeakingSubmissions = async (req, res) => {
  const items = await toeicService.listSpeakingSubmissions(resolveUserId(req));
  return sendSuccess(res, items);
};

exports.getAdaptiveOverview = async (req, res) => {
  const overview = await errorAdaptive.getAdaptiveOverview(resolveUserId(req));
  return sendSuccess(res, overview);
};

exports.getAdaptiveDrills = async (req, res) => {
  const drills = await errorAdaptive.getAdaptiveDrillQuestions(resolveUserId(req));
  return sendSuccess(res, drills);
};

exports.generateAdaptiveDrill = async (req, res) => {
  const drills = await toeicService.generateAdaptiveDrill(resolveUserId(req), req.body?.count);
  return sendSuccess(res, drills);
};

exports.resolveErrorLog = async (req, res) => {
  const resolved = await errorAdaptive.resolveErrorLog(resolveUserId(req), req.params.id);
  return sendSuccess(res, resolved, { message: 'Đã đánh dấu khắc phục lỗi sai' });
};

exports.listReferenceTemplates = async (req, res) => {
  const templates = await toeicService.listReferenceTemplates(req.query);
  return sendSuccess(res, templates);
};

exports.generateIsomorphicDrafts = async (req, res) => {
  const drafts = await toeicService.generateIsomorphicDrafts(req.params.id, req.body);
  return sendSuccess(res, drafts, {
    status: 201,
    message: `Đã sinh ${drafts.length} câu hỏi đồng dạng chờ Admin kiểm duyệt`
  });
};

exports.importReferenceTemplates = async (req, res) => {
  const result = await toeicService.importReferenceTemplates(req.file);
  return sendSuccess(res, result, {
    status: 201,
    message: `Đã nhập ${result.importedCount} câu hỏi mẫu chuẩn`
  });
};
