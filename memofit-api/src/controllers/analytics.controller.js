const analyticsService = require('../services/analytics.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId } = require('../utils/requestContext');

exports.getStreak = async (req, res) => {
  const data = await analyticsService.getUserStreak(resolveUserId(req));
  return sendSuccess(res, data);
};

exports.getHeatmap = async (req, res) => {
  const year = req.query.year === undefined ? new Date().getFullYear() : Number(req.query.year);
  const data = await analyticsService.getHeatmapData(resolveUserId(req), year);
  return sendSuccess(res, data);
};

exports.recordActivity = async (req, res) => {
  const { wordsLearned = 0, studyTimeSeconds = 0 } = req.body || {};
  const data = await analyticsService.recordDailyActivity(resolveUserId(req), {
    wordsLearned,
    studyTimeSeconds
  });
  return sendSuccess(res, data);
};

exports.getExecutiveOverview = async (req, res) => {
  const data = await analyticsService.getExecutiveAnalytics();
  return sendSuccess(res, data);
};

exports.getExecutiveSeries = async (req, res) => {
  const data = await analyticsService.getExecutiveSeries(req.query.days);
  return sendSuccess(res, data);
};
