const prisma = require('../lib/prisma');

const MIN_QUALITY = 0;
const MAX_QUALITY = 5;
const PASSING_QUALITY = 3;
const INITIAL_EASE_FACTOR = 2.5;
const MIN_EASE_FACTOR = 1.3;
const FIRST_INTERVAL_DAYS = 1;
const SECOND_INTERVAL_DAYS = 6;
const MASTERED_INTERVAL_CONFIG_KEY = 'SM2_MASTERED_INTERVAL_DAYS';
const SRS_MAX_INTERVAL_CONFIG_KEY = 'SRS_MAX_INTERVAL_DAYS';

const getMasteredIntervalDays = async (tx = prisma) => {
  const config = await tx.system_configurations.findUnique({
    where: { config_key: MASTERED_INTERVAL_CONFIG_KEY }
  });
  if (!config) {
    const error = new Error('Cấu hình SM2_MASTERED_INTERVAL_DAYS không tồn tại');
    error.statusCode = 500;
    error.code = 'INTERNAL_ERROR';
    throw error;
  }
  const value = Number(config.config_value);
  if (!Number.isInteger(value) || value <= 0) {
    const error = new Error('Cấu hình SM2_MASTERED_INTERVAL_DAYS không hợp lệ');
    error.statusCode = 500;
    error.code = 'INTERNAL_ERROR';
    throw error;
  }
  return value;
};

const getMaxIntervalDays = async (tx = prisma) => {
  const config = await tx.system_configurations.findUnique({
    where: { config_key: SRS_MAX_INTERVAL_CONFIG_KEY }
  });
  if (!config) {
    const error = new Error('Cấu hình SRS_MAX_INTERVAL_DAYS không tồn tại');
    error.statusCode = 500;
    error.code = 'INTERNAL_ERROR';
    throw error;
  }
  const value = Number(config.config_value);
  if (!Number.isInteger(value) || value <= 0) {
    const error = new Error('Cấu hình SRS_MAX_INTERVAL_DAYS không hợp lệ');
    error.statusCode = 500;
    error.code = 'INTERNAL_ERROR';
    throw error;
  }
  return value;
};

const resolveStatus = (quality, previousRepetitions, nextIntervalDays, masteredIntervalDays) => {
  if (quality < PASSING_QUALITY) {
    return previousRepetitions > 0 ? 'warning' : 'learning';
  }
  if (masteredIntervalDays !== null && nextIntervalDays >= masteredIntervalDays) {
    return 'mastered';
  }
  return 'learning';
};

const calculateSM2 = (quality, repetitions, intervalDays, easeFactor, masteredIntervalDays, maxIntervalDays) => {
  const previousRepetitions = repetitions ?? 0;
  const previousInterval = intervalDays ?? 0;
  const previousEase = easeFactor || INITIAL_EASE_FACTOR;

  let nextRepetitions;
  let nextInterval;

  if (quality >= PASSING_QUALITY) {
    if (previousRepetitions === 0) {
      nextInterval = FIRST_INTERVAL_DAYS;
    } else if (previousRepetitions === 1) {
      nextInterval = SECOND_INTERVAL_DAYS;
    } else {
      nextInterval = Math.round(previousInterval * previousEase);
    }
    nextRepetitions = previousRepetitions + 1;
  } else {
    nextRepetitions = 0;
    nextInterval = FIRST_INTERVAL_DAYS;
  }

  if (maxIntervalDays !== undefined && maxIntervalDays !== null) {
    nextInterval = Math.min(nextInterval, maxIntervalDays);
  }

  const qualityGap = MAX_QUALITY - quality;
  const nextEase = Math.max(MIN_EASE_FACTOR, previousEase + (0.1 - qualityGap * (0.08 + qualityGap * 0.02)));

  const reviewedAt = new Date();
  const nextReviewDate = new Date(reviewedAt);
  nextReviewDate.setDate(nextReviewDate.getDate() + nextInterval);

  return {
    repetitions: nextRepetitions,
    interval_days: nextInterval,
    ease_factor: parseFloat(nextEase.toFixed(2)),
    next_review_date: nextReviewDate,
    status: resolveStatus(quality, previousRepetitions, nextInterval, masteredIntervalDays),
    last_reviewed_at: reviewedAt
  };
};

module.exports = {
  calculateSM2,
  getMasteredIntervalDays,
  getMaxIntervalDays,
  resolveStatus,
  MIN_QUALITY,
  MAX_QUALITY,
  PASSING_QUALITY,
  INITIAL_EASE_FACTOR,
  MIN_EASE_FACTOR,
  FIRST_INTERVAL_DAYS,
  SECOND_INTERVAL_DAYS,
  MASTERED_INTERVAL_CONFIG_KEY,
  SRS_MAX_INTERVAL_CONFIG_KEY
};
