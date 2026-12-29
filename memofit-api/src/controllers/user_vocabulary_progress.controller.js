const srsReviewService = require('../services/srsReview.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId, isStaffAdmin } = require('../utils/requestContext');

exports.getDueReviews = async (req, res) => {
  const { dueList, maxIntervalDays } = await srsReviewService.getDueReviews(resolveUserId(req));
  return sendSuccess(res, dueList, {
    meta: { total: dueList.length, maxIntervalDays }
  });
};

exports.recordReview = async (req, res) => {
  const progress = await srsReviewService.recordReview(resolveUserId(req), req.body || {});
  return sendSuccess(res, progress);
};

exports.getUserVocabularyProgress = async (req, res) => {
  const progress = await srsReviewService.getProgressById(
    req.params.id,
    resolveUserId(req),
    isStaffAdmin(req.user)
  );
  return sendSuccess(res, progress);
};

exports.createUserVocabularyProgress = async (req, res) => {
  const created = await srsReviewService.createProgress(
    req.body || {},
    resolveUserId(req),
    isStaffAdmin(req.user)
  );
  return sendSuccess(res, created, { status: 201 });
};

exports.updateUserVocabularyProgress = async (req, res) => {
  const updated = await srsReviewService.updateProgress(
    req.params.id,
    req.body || {},
    resolveUserId(req),
    isStaffAdmin(req.user)
  );
  return sendSuccess(res, updated);
};

exports.deleteUserVocabularyProgress = async (req, res) => {
  await srsReviewService.deleteProgress(req.params.id, resolveUserId(req), isStaffAdmin(req.user));
  return sendSuccess(res, { message: 'Xoá tiến trình học từ vựng thành công' });
};
