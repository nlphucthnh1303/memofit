const analyticsService = require('../services/analytics.service');
const { sendSuccess } = require('../utils/apiResponse');

exports.getStreak = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const data = await analyticsService.getUserStreak(userId);
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

exports.getHeatmap = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const year = req.query.year === undefined ? new Date().getFullYear() : Number(req.query.year);
    const data = await analyticsService.getHeatmapData(userId, year);
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

exports.recordActivity = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const { wordsLearned = 0, studyTimeSeconds = 0 } = req.body || {};
    const data = await analyticsService.recordDailyActivity(userId, { wordsLearned, studyTimeSeconds });
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

exports.getExecutiveOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getExecutiveAnalytics();
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

exports.getExecutiveSeries = async (req, res, next) => {
  try {
    const data = await analyticsService.getExecutiveSeries(req.query.days);
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};
