const prisma = require('../lib/prisma');
const { notFound, badRequest, conflict } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

exports.getExamQuestions = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const where = { is_delete: '0' };
  if (query.exam_id) where.exam_id = Number(query.exam_id);

  const [items, total] = await prisma.$transaction([
    prisma.exam_questions.findMany({ where, skip, take, orderBy: { order_index: 'asc' } }),
    prisma.exam_questions.count({ where })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};

exports.getExamQuestionById = async (id) => {
  const item = await prisma.exam_questions.findFirst({ where: { id: Number(id), is_delete: '0' } });
  if (!item) {
    throw notFound('Không tìm thấy câu hỏi trong đề thi');
  }
  return item;
};

exports.createExamQuestion = async ({ exam_id, question_id, order_index }) => {
  const eid = Number(exam_id);
  const qid = Number(question_id);

  const [exam, question, existing] = await Promise.all([
    prisma.exams.findFirst({ where: { id: eid, is_delete: '0' } }),
    prisma.questions.findFirst({ where: { id: qid, is_delete: '0' } }),
    prisma.exam_questions.findFirst({ where: { exam_id: eid, question_id: qid, is_delete: '0' } })
  ]);

  if (!exam) throw notFound('Không tìm thấy đề thi');
  if (!question) throw notFound('Không tìm thấy câu hỏi');
  if (!question.is_approved) throw badRequest('Câu hỏi chưa được duyệt');
  if (existing) throw conflict('Câu hỏi đã tồn tại trong đề thi');

  return prisma.exam_questions.create({
    data: {
      exam_id: eid,
      question_id: qid,
      order_index: order_index !== undefined ? Number(order_index) : 0
    }
  });
};

exports.createMultipleExamQuestions = async (examQuestionsData) => {
  const examIds = [...new Set(examQuestionsData.map((item) => Number(item.exam_id)))];
  const questionIds = [...new Set(examQuestionsData.map((item) => Number(item.question_id)))];

  const [exams, questions] = await Promise.all([
    prisma.exams.findMany({ where: { id: { in: examIds }, is_delete: '0' }, select: { id: true } }),
    prisma.questions.findMany({ where: { id: { in: questionIds }, is_delete: '0' }, select: { id: true, is_approved: true } })
  ]);

  const examSet = new Set(exams.map((e) => e.id));
  for (const examId of examIds) {
    if (!examSet.has(examId)) throw notFound('Không tìm thấy đề thi');
  }

  const questionMap = new Map(questions.map((q) => [q.id, q]));
  for (const qId of questionIds) {
    if (!questionMap.has(qId)) throw notFound('Không tìm thấy câu hỏi');
  }

  const unapprovedIds = questionIds.filter((qId) => {
    const q = questionMap.get(qId);
    return q && !q.is_approved;
  });
  if (unapprovedIds.length > 0) {
    throw badRequest('Câu hỏi chưa được duyệt', unapprovedIds);
  }

  const existingInExam = await prisma.exam_questions.findMany({
    where: {
      OR: examQuestionsData.map((item) => ({
        exam_id: Number(item.exam_id),
        question_id: Number(item.question_id)
      })),
      is_delete: '0'
    }
  });
  if (existingInExam.length > 0) {
    throw conflict('Câu hỏi đã tồn tại trong đề thi');
  }

  const seen = new Set();
  for (const item of examQuestionsData) {
    const pair = `${item.exam_id}:${item.question_id}`;
    if (seen.has(pair)) throw conflict('Câu hỏi đã tồn tại trong đề thi');
    seen.add(pair);
  }

  return prisma.exam_questions.createMany({
    data: examQuestionsData.map((item) => ({
      exam_id: Number(item.exam_id),
      question_id: Number(item.question_id),
      order_index: item.order_index !== undefined ? Number(item.order_index) : 0
    }))
  });
};

exports.updateExamQuestion = async (id, { exam_id, question_id, order_index }) => {
  const eqId = Number(id);
  const existing = await prisma.exam_questions.findFirst({ where: { id: eqId, is_delete: '0' } });
  if (!existing) throw notFound('Không tìm thấy câu hỏi trong đề thi');

  if (exam_id !== undefined) {
    const exam = await prisma.exams.findFirst({ where: { id: Number(exam_id), is_delete: '0' } });
    if (!exam) throw notFound('Không tìm thấy đề thi');
  }
  if (question_id !== undefined) {
    const question = await prisma.questions.findFirst({ where: { id: Number(question_id), is_delete: '0' } });
    if (!question) throw notFound('Không tìm thấy câu hỏi');
  }

  return prisma.exam_questions.update({
    where: { id: eqId },
    data: {
      exam_id: exam_id !== undefined ? Number(exam_id) : undefined,
      question_id: question_id !== undefined ? Number(question_id) : undefined,
      order_index: order_index !== undefined ? Number(order_index) : undefined
    }
  });
};

exports.deleteExamQuestion = async (id) => {
  const eqId = Number(id);
  const existing = await prisma.exam_questions.findFirst({ where: { id: eqId, is_delete: '0' } });
  if (!existing) throw notFound('Không tìm thấy câu hỏi trong đề thi');

  return prisma.exam_questions.update({ where: { id: eqId }, data: { is_delete: '1' } });
};
