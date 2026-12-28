const prisma = require('../lib/prisma');
const analyticsService = require('../services/analytics.service');
const {
  calculateSM2,
  getMasteredIntervalDays,
  getMaxIntervalDays,
  INITIAL_EASE_FACTOR
} = require('../services/sm2.service');
const { sendSuccess, notFound, badRequest } = require('../utils/apiResponse');
const { STAFF_ADMIN } = require('../middleware/rbac.middleware');

const resolveRequesterId = (req) => Number(req.user.id || req.user.userId);
const isStaffAdmin = (req) => STAFF_ADMIN.includes(req.user.role);
const buildOwnedProgressWhere = (req, id) => ({
  id,
  is_delete: '0',
  ...(isStaffAdmin(req) ? {} : { user_id: resolveRequesterId(req) })
});

const isSameLocalDay = (first, second) => first.getFullYear() === second.getFullYear()
  && first.getMonth() === second.getMonth()
  && first.getDate() === second.getDate();

exports.getDueReviews = async (req, res, next) => {
  try {
    const userId = Number(req.user.id || req.user.userId);
    const now = new Date();

    const [dueList, maxIntervalDays] = await Promise.all([
      prisma.user_vocabulary_progress.findMany({
        where: {
          user_id: userId,
          is_delete: '0',
          vocabularies: { is_delete: '0' },
          OR: [
            { next_review_date: { lte: now } },
            { next_review_date: null }
          ]
        },
        include: {
          vocabularies: true
        },
        orderBy: {
          next_review_date: 'asc'
        },
        take: 30
      }),
      getMaxIntervalDays()
    ]);

    return sendSuccess(res, dueList, {
      meta: {
        total: dueList.length,
        maxIntervalDays
      }
    });
  } catch (error) {
    return next(error);
  }
};

exports.recordReview = async (req, res, next) => {
  try {
    const userId = Number(req.user.id || req.user.userId);
    const { vocabulary_id, rating, study_time_seconds = 0 } = req.body || {};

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
      const existing = await tx.user_vocabulary_progress.findFirst({
        where: {
          user_id: userId,
          vocabulary_id: vocabId,
          is_delete: '0'
        }
      });

      const sm2 = calculateSM2(
        numericRating,
        existing?.repetitions ?? 0,
        existing?.interval_days ?? 0,
        existing?.ease_factor || INITIAL_EASE_FACTOR,
        masteredIntervalDays,
        maxIntervalDays
      );

      const progress = existing
        ? await tx.user_vocabulary_progress.update({
            where: { id: existing.id },
            data: sm2,
            include: { vocabularies: true }
          })
        : await tx.user_vocabulary_progress.create({
            data: {
              user_id: userId,
              vocabulary_id: vocabId,
              ...sm2
            },
            include: { vocabularies: true }
          });

      const reviewedEarlierToday = existing?.last_reviewed_at
        ? isSameLocalDay(existing.last_reviewed_at, sm2.last_reviewed_at)
        : false;

      const activity = await analyticsService.recordDailyActivity(
        userId,
        { wordsLearned: reviewedEarlierToday ? 0 : 1, studyTimeSeconds: Number(study_time_seconds) },
        tx
      );

      return { progress, sm2, activity };
    });

    return sendSuccess(res, result.progress);
  } catch (error) {
    return next(error);
  }
};

exports.getUserVocabularyProgress = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const progress = await prisma.user_vocabulary_progress.findFirst({
      where: buildOwnedProgressWhere(req, id)
    });

    if (!progress) {
      throw notFound('Không tìm thấy tiến trình học từ vựng');
    }

    return sendSuccess(res, progress);
  } catch (error) {
    return next(error);
  }
};

exports.createUserVocabularyProgress = async (req, res, next) => {
  try {
    const data = req.body || {};
    const vocabulary = await prisma.vocabularies.findFirst({
      where: { id: Number(data.vocabulary_id), is_delete: '0' },
      select: { id: true }
    });

    if (!vocabulary) {
      throw notFound('Không tìm thấy từ vựng');
    }

    const created = await prisma.user_vocabulary_progress.create({
      data: {
        user_id: data.user_id && isStaffAdmin(req) ? Number(data.user_id) : resolveRequesterId(req),
        vocabulary_id: Number(data.vocabulary_id),
        repetitions: data.repetitions !== undefined ? Number(data.repetitions) : 0,
        interval_days: data.interval_days !== undefined ? Number(data.interval_days) : 0,
        ease_factor: data.ease_factor !== undefined ? Number(data.ease_factor) : INITIAL_EASE_FACTOR,
        next_review_date: data.next_review_date ? new Date(data.next_review_date) : new Date(),
        status: data.status || 'learning',
        last_reviewed_at: data.last_reviewed_at ? new Date(data.last_reviewed_at) : new Date()
      }
    });

    return sendSuccess(res, created, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateUserVocabularyProgress = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.user_vocabulary_progress.findFirst({
      where: buildOwnedProgressWhere(req, id)
    });

    if (!existing) {
      throw notFound('Không tìm thấy tiến trình học từ vựng');
    }

    const data = req.body || {};
    const updated = await prisma.user_vocabulary_progress.update({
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

    return sendSuccess(res, updated);
  } catch (error) {
    return next(error);
  }
};

exports.deleteUserVocabularyProgress = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.user_vocabulary_progress.findFirst({
      where: buildOwnedProgressWhere(req, id)
    });

    if (!existing) {
      throw notFound('Không tìm thấy tiến trình học từ vựng');
    }

    await prisma.user_vocabulary_progress.update({
      where: { id: existing.id },
      data: { is_delete: '1' }
    });

    return sendSuccess(res, { message: 'Xoá tiến trình học từ vựng thành công' });
  } catch (error) {
    return next(error);
  }
};
