const prisma = require('../lib/prisma');
const {
  calculateSM2,
  getMasteredIntervalDays,
  getMaxIntervalDays,
  INITIAL_EASE_FACTOR
} = require('../services/sm2.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { STAFF_ADMIN } = require('../middleware/rbac.middleware');

exports.getQuizResults = async (req, res, next) => {
  try {
    const { page, limit, skip, take } = parsePagination(req.query);
    const where = { is_delete: '0' };
    const [total, results] = await Promise.all([
      prisma.quiz_results.count({ where }),
      prisma.quiz_results.findMany({
        where,
        skip,
        take,
        orderBy: { id: 'desc' }
      })
    ]);
    return sendSuccess(res, results, { meta: buildMeta(page, limit, total) });
  } catch (error) {
    return next(error);
  }
};

exports.getQuizResult = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const isStaffAdmin = STAFF_ADMIN.includes(req.user.role);
    const result = await prisma.quiz_results.findFirst({
      where: {
        id,
        is_delete: '0',
        ...(isStaffAdmin ? {} : { quiz_sessions: { user_id: Number(req.user.userId || req.user.id) } })
      }
    });

    if (!result) {
      throw notFound('Không tìm thấy kết quả bài tập');
    }

    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.createQuizResult = async (req, res, next) => {
  try {
    const {
      session_id,
      vocabulary_id,
      question_id,
      user_answer,
      is_correct,
      response_time_ms
    } = req.body;

    const userId = Number(req.user.userId || req.user.id);

    const ownedSession = await prisma.quiz_sessions.findFirst({
      where: { id: Number(session_id), user_id: userId, is_delete: '0' },
      select: { id: true }
    });

    if (!ownedSession) {
      throw notFound('Không tìm thấy phiên làm bài tập');
    }

    let sm2Score = is_correct
      ? response_time_ms < 3000
        ? 5
        : response_time_ms < 8000
          ? 4
          : 3
      : 1;

    const [masteredIntervalDays, maxIntervalDays] = await Promise.all([
      getMasteredIntervalDays(),
      getMaxIntervalDays()
    ]);

    const [result] = await prisma.$transaction(async (tx) => {
      const quizResult = await tx.quiz_results.create({
        data: {
          session_id: Number(session_id),
          vocabulary_id: vocabulary_id ? Number(vocabulary_id) : null,
          question_id: question_id ? Number(question_id) : null,
          user_answer,
          is_correct,
          sm2_score: sm2Score,
          response_time_ms: Number(response_time_ms)
        }
      });

      if (vocabulary_id) {
        let progress = await tx.user_vocabulary_progress.findFirst({
          where: { user_id: userId, vocabulary_id: Number(vocabulary_id), is_delete: '0' }
        });

        const sm2 = calculateSM2(
          sm2Score,
          progress?.repetitions ?? 0,
          progress?.interval_days ?? 0,
          progress?.ease_factor || INITIAL_EASE_FACTOR,
          masteredIntervalDays,
          maxIntervalDays
        );

        if (!progress) {
          await tx.user_vocabulary_progress.create({
            data: {
              user_id: userId,
              vocabulary_id: Number(vocabulary_id),
              ...sm2
            }
          });
        } else {
          await tx.user_vocabulary_progress.update({
            where: { id: progress.id },
            data: sm2
          });
        }
      }

      return [quizResult];
    });

    return sendSuccess(res, result, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateQuizResult = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.quiz_results.findFirst({
      where: { id, is_delete: '0' }
    });

    if (!existing) {
      throw notFound('Không tìm thấy kết quả bài tập');
    }

    const {
      session_id,
      vocabulary_id,
      question_id,
      user_answer,
      is_correct,
      sm2_score,
      response_time_ms
    } = req.body;

    const updatedResult = await prisma.quiz_results.update({
      where: { id },
      data: {
        ...(session_id !== undefined && { session_id: Number(session_id) }),
        ...(vocabulary_id !== undefined && { vocabulary_id: vocabulary_id ? Number(vocabulary_id) : null }),
        ...(question_id !== undefined && { question_id: question_id ? Number(question_id) : null }),
        ...(user_answer !== undefined && { user_answer }),
        ...(is_correct !== undefined && { is_correct }),
        ...(sm2_score !== undefined && { sm2_score: Number(sm2_score) }),
        ...(response_time_ms !== undefined && { response_time_ms: Number(response_time_ms) })
      }
    });
    return sendSuccess(res, updatedResult);
  } catch (error) {
    return next(error);
  }
};

exports.deleteQuizResult = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.quiz_results.findFirst({
      where: { id, is_delete: '0' }
    });

    if (!existing) {
      throw notFound('Không tìm thấy kết quả bài tập');
    }

    const deletedResult = await prisma.quiz_results.update({
      where: { id },
      data: { is_delete: '1' }
    });
    return sendSuccess(res, deletedResult);
  } catch (error) {
    return next(error);
  }
};
