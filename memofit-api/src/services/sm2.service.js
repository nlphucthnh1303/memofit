const prisma = require('../lib/prisma');

const MIN_QUALITY = 0;
const MAX_QUALITY = 5;
const PASSING_QUALITY = 2;
const HARD_QUALITY = 2;
const INITIAL_EASE_FACTOR = 2.5;
const MIN_EASE_FACTOR = 1.3;
const FIRST_INTERVAL_DAYS = 1;
const SECOND_INTERVAL_DAYS = 6;
const MASTERED_INTERVAL_CONFIG_KEY = 'SM2_MASTERED_INTERVAL_DAYS';
const SRS_MAX_INTERVAL_CONFIG_KEY = 'SRS_MAX_INTERVAL_DAYS';

const DEFAULT_MASTERED_INTERVAL_DAYS = 21;
const DEFAULT_MAX_INTERVAL_DAYS = 180;

const getMasteredIntervalDays = async (tx = prisma) => {
  const config = await tx.system_configurations.findUnique({
    where: { config_key: MASTERED_INTERVAL_CONFIG_KEY }
  });
  if (!config) {
    return DEFAULT_MASTERED_INTERVAL_DAYS;
  }
  const value = Number(config.config_value);
  if (!Number.isInteger(value) || value <= 0) {
    return DEFAULT_MASTERED_INTERVAL_DAYS;
  }
  return value;
};

const getMaxIntervalDays = async (tx = prisma) => {
  const config = await tx.system_configurations.findUnique({
    where: { config_key: SRS_MAX_INTERVAL_CONFIG_KEY }
  });
  if (!config) {
    return DEFAULT_MAX_INTERVAL_DAYS;
  }
  const value = Number(config.config_value);
  if (!Number.isInteger(value) || value <= 0) {
    return DEFAULT_MAX_INTERVAL_DAYS;
  }
  return value;
};

const resolveStatus = (quality, nextIntervalDays, masteredIntervalDays) => {
  if (quality < PASSING_QUALITY) {
    return 'warning';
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
    if (quality === HARD_QUALITY) {
      if (previousRepetitions === 0) {
        nextInterval = FIRST_INTERVAL_DAYS;
      } else if (previousRepetitions === 1) {
        nextInterval = 3;
      } else {
        nextInterval = Math.max(previousInterval + 1, Math.round(previousInterval * Math.max(1.2, previousEase * 0.8)));
      }
    } else if (previousRepetitions === 0) {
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
    status: resolveStatus(quality, nextInterval, masteredIntervalDays),
    last_reviewed_at: reviewedAt
  };
};

const upsertVocabularyProgress = async (
  tx,
  { userId, vocabularyId, quality, masteredIntervalDays, maxIntervalDays, includeVocabulary = false }
) => {
  const uid = Number(userId);
  const vid = Number(vocabularyId);
  const existing = await tx.user_vocabulary_progress.findFirst({
    where: {
      user_id: uid,
      vocabulary_id: vid,
      is_delete: '0'
    }
  });

  const sm2 = calculateSM2(
    quality,
    existing?.repetitions ?? 0,
    existing?.interval_days ?? 0,
    existing?.ease_factor || INITIAL_EASE_FACTOR,
    masteredIntervalDays,
    maxIntervalDays
  );

  const includeOption = includeVocabulary ? { include: { vocabularies: true } } : {};

  const progress = existing
    ? await tx.user_vocabulary_progress.update({
        where: { id: existing.id },
        data: sm2,
        ...includeOption
      })
    : await tx.user_vocabulary_progress.create({
        data: {
          user_id: uid,
          vocabulary_id: vid,
          ...sm2,
          is_delete: '0'
        },
        ...includeOption
      });

  return { progress, sm2, existing };
};

module.exports = {
  calculateSM2,
  upsertVocabularyProgress,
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
