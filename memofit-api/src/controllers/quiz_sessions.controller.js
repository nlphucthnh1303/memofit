const prisma = require('../lib/prisma');
const { sendSuccess, notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { STAFF_ADMIN } = require('../middleware/rbac.middleware');

const resolveRequesterId = (req) => Number(req.user.userId || req.user.id);
const isStaffAdmin = (req) => STAFF_ADMIN.includes(req.user.role);
const buildOwnedSessionWhere = (req, id) => ({
  id,
  is_delete: '0',
  ...(isStaffAdmin(req) ? {} : { user_id: resolveRequesterId(req) })
});

exports.getQuizSessions = async (req, res, next) => {
  try {
    const { page, limit, skip, take } = parsePagination(req.query);
    const where = { is_delete: '0' };
    const [total, sessions] = await Promise.all([
      prisma.quiz_sessions.count({ where }),
      prisma.quiz_sessions.findMany({
        where,
        skip,
        take,
        orderBy: { id: 'desc' }
      })
    ]);
    return sendSuccess(res, sessions, { meta: buildMeta(page, limit, total) });
  } catch (error) {
    return next(error);
  }
};

exports.getQuizSession = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const session = await prisma.quiz_sessions.findFirst({
      where: buildOwnedSessionWhere(req, id)
    });

    if (!session) {
      throw notFound('Không tìm thấy phiên làm bài tập');
    }

    return sendSuccess(res, session);
  } catch (error) {
    return next(error);
  }
};

exports.createQuizSession = async (req, res, next) => {
  try {
    const userId = req.body.user_id && isStaffAdmin(req) ? Number(req.body.user_id) : resolveRequesterId(req);
    const { mode, started_at, ended_at, exam_id } = req.body;
    const session = await prisma.quiz_sessions.create({
      data: {
        user_id: userId,
        mode,
        started_at: started_at ? new Date(started_at) : new Date(),
        ended_at: ended_at ? new Date(ended_at) : null,
        exam_id: exam_id ? Number(exam_id) : null
      }
    });
    return sendSuccess(res, session, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateQuizSession = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.quiz_sessions.findFirst({
      where: { id, is_delete: '0' }
    });

    if (!existing) {
      throw notFound('Không tìm thấy phiên làm bài tập');
    }

    const { user_id, mode, started_at, ended_at, exam_id } = req.body;
    const updatedSession = await prisma.quiz_sessions.update({
      where: { id },
      data: {
        ...(user_id !== undefined && { user_id: Number(user_id) }),
        ...(mode !== undefined && { mode }),
        ...(started_at !== undefined && { started_at: new Date(started_at) }),
        ...(ended_at !== undefined && { ended_at: ended_at ? new Date(ended_at) : null }),
        ...(exam_id !== undefined && { exam_id: exam_id ? Number(exam_id) : null })
      }
    });
    return sendSuccess(res, updatedSession);
  } catch (error) {
    return next(error);
  }
};

exports.updateTimeEndQuizSession = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.quiz_sessions.findFirst({
      where: buildOwnedSessionWhere(req, id)
    });

    if (!existing) {
      throw notFound('Không tìm thấy phiên làm bài tập');
    }

    const { ended_at } = req.body;
    const updatedSession = await prisma.quiz_sessions.update({
      where: { id },
      data: {
        ended_at: ended_at ? new Date(ended_at) : new Date()
      }
    });
    return sendSuccess(res, updatedSession);
  } catch (error) {
    return next(error);
  }
};

exports.deleteQuizSession = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.quiz_sessions.findFirst({
      where: { id, is_delete: '0' }
    });

    if (!existing) {
      throw notFound('Không tìm thấy phiên làm bài tập');
    }

    const deletedSession = await prisma.quiz_sessions.update({
      where: { id },
      data: { is_delete: '1' }
    });
    return sendSuccess(res, deletedSession);
  } catch (error) {
    return next(error);
  }
};
