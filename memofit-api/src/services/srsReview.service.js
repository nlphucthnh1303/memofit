const prisma = require('../lib/prisma');
const analyticsService = require('./analytics.service');
const {
  upsertVocabularyProgress,
  getMasteredIntervalDays,
  getMaxIntervalDays,
  INITIAL_EASE_FACTOR
} = require('./sm2.service');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

const isSameLocalDay = (first, second) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

const buildOwnedWhere = (id, userId, isAdmin) => ({
  id: Number(id),
  is_delete: '0',
  ...(isAdmin ? {} : { user_id: Number(userId) })
});

const buildDueReviewWhere = (userId, now = new Date()) => ({
  user_id: Number(userId),
  is_delete: '0',
  vocabularies: { is_delete: '0' },
  OR: [{ next_review_date: { lte: now } }, { next_review_date: null }, { status: 'warning' }]
});

exports.buildDueReviewWhere = buildDueReviewWhere;

exports.getDueReviews = async (userId) => {
  const now = new Date();
  const [dueList, maxIntervalDays] = await Promise.all([
    prisma.user_vocabulary_progress.findMany({
      where: buildDueReviewWhere(userId, now),
      include: { vocabularies: true },
      orderBy: { next_review_date: 'asc' }
    }),
    getMaxIntervalDays()
  ]);

  return { dueList, maxIntervalDays };
};

exports.recordReview = async (userId, { vocabulary_id, rating, study_time_seconds = 0 }) => {
  const uid = Number(userId);
  const vocabId = Number(vocabulary_id);
  const numericRating = Number(rating);

  const vocabulary = await prisma.vocabularies.findFirst({
    where: { id: vocabId, is_delete: '0' },
    select: { id: true }
  });
  if (!vocabulary) {
    throw notFound('Không tìm thấy từ vựng');
  }

  const [masteredIntervalDays, maxIntervalDays] = await Promise.all([
    getMasteredIntervalDays(),
    getMaxIntervalDays()
  ]);

  const result = await prisma.$transaction(async (tx) => {
    const { progress, sm2, existing } = await upsertVocabularyProgress(tx, {
      userId: uid,
      vocabularyId: vocabId,
      quality: numericRating,
      masteredIntervalDays,
      maxIntervalDays,
      includeVocabulary: true
    });

    const reviewedEarlierToday = existing?.last_reviewed_at
      ? isSameLocalDay(existing.last_reviewed_at, sm2.last_reviewed_at)
      : false;

    await analyticsService.recordDailyActivity(
      uid,
      { wordsLearned: reviewedEarlierToday ? 0 : 1, studyTimeSeconds: Number(study_time_seconds) },
      tx
    );

    return progress;
  });

  return result;
};

exports.listProgress = async (query = {}, userId, isAdmin = false) => {
  const { page, limit, skip, take } = parsePagination(query);
  const where = {
    is_delete: '0',
    ...(isAdmin ? {} : { user_id: Number(userId) })
  };

  const [total, items] = await Promise.all([
    prisma.user_vocabulary_progress.count({ where }),
    prisma.user_vocabulary_progress.findMany({
      where,
      skip,
      take,
      include: { vocabularies: true },
      orderBy: { id: 'desc' }
    })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};

exports.getProgressById = async (id, userId, isAdmin = false) => {
  const progress = await prisma.user_vocabulary_progress.findFirst({
    where: buildOwnedWhere(id, userId, isAdmin)
  });
  if (!progress) {
    throw notFound('Không tìm thấy tiến trình học từ vựng');
  }
  return progress;
};

exports.createProgress = async (data, requesterId, isAdmin = false) => {
  const vocabulary = await prisma.vocabularies.findFirst({
    where: { id: Number(data.vocabulary_id), is_delete: '0' },
    select: { id: true }
  });
  if (!vocabulary) {
    throw notFound('Không tìm thấy từ vựng');
  }

  return prisma.user_vocabulary_progress.create({
    data: {
      user_id: data.user_id && isAdmin ? Number(data.user_id) : Number(requesterId),
      vocabulary_id: Number(data.vocabulary_id),
      repetitions: data.repetitions !== undefined ? Number(data.repetitions) : 0,
      interval_days: data.interval_days !== undefined ? Number(data.interval_days) : 0,
      ease_factor: data.ease_factor !== undefined ? Number(data.ease_factor) : INITIAL_EASE_FACTOR,
      next_review_date: data.next_review_date ? new Date(data.next_review_date) : new Date(),
      status: data.status || 'learning',
      last_reviewed_at: data.last_reviewed_at ? new Date(data.last_reviewed_at) : new Date()
    }
  });
};

exports.updateProgress = async (id, data, userId, isAdmin = false) => {
  const existing = await prisma.user_vocabulary_progress.findFirst({
    where: buildOwnedWhere(id, userId, isAdmin)
  });
  if (!existing) {
    throw notFound('Không tìm thấy tiến trình học từ vựng');
  }

  return prisma.user_vocabulary_progress.update({
    where: { id: existing.id },
    data: {
      ...(data.repetitions !== undefined && { repetitions: Number(data.repetitions) }),
      ...(data.interval_days !== undefined && { interval_days: Number(data.interval_days) }),
      ...(data.ease_factor !== undefined && { ease_factor: Number(data.ease_factor) }),
      ...(data.next_review_date !== undefined && { next_review_date: new Date(data.next_review_date) }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.last_reviewed_at !== undefined && { last_reviewed_at: new Date(data.last_reviewed_at) })
    }
  });
};

exports.deleteProgress = async (id, userId, isAdmin = false) => {
  const existing = await prisma.user_vocabulary_progress.findFirst({
    where: buildOwnedWhere(id, userId, isAdmin)
  });
  if (!existing) {
    throw notFound('Không tìm thấy tiến trình học từ vựng');
  }

  await prisma.user_vocabulary_progress.update({
    where: { id: existing.id },
    data: { is_delete: '1' }
  });
};
