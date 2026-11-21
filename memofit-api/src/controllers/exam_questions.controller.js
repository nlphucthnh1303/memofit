const prisma = require("../lib/prisma");
const { sendSuccess, notFound, badRequest, conflict } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");

exports.getExamQuestions = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const where = { is_delete: "0" };
  if (req.query.exam_id) {
    where.exam_id = Number(req.query.exam_id);
  }

  const [items, total] = await prisma.$transaction([
    prisma.exam_questions.findMany({
      where,
      skip,
      take,
      orderBy: { order_index: "asc" }
    }),
    prisma.exam_questions.count({ where })
  ]);

  return sendSuccess(res, items, {
    meta: buildMeta(page, limit, total),
    message: "Lấy danh sách câu hỏi trong đề thi thành công"
  });
};

exports.getExamQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const item = await prisma.exam_questions.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!item) {
    throw notFound("Không tìm thấy câu hỏi trong đề thi");
  }

  return sendSuccess(res, item, {
    message: "Lấy thông tin câu hỏi trong đề thi thành công"
  });
};

exports.createExamQuestion = async (req, res) => {
  const { exam_id, question_id, order_index } = req.body;

  const [exam, question, existing] = await Promise.all([
    prisma.exams.findFirst({ where: { id: Number(exam_id), is_delete: "0" } }),
    prisma.questions.findFirst({ where: { id: Number(question_id), is_delete: "0" } }),
    prisma.exam_questions.findFirst({
      where: {
        exam_id: Number(exam_id),
        question_id: Number(question_id),
        is_delete: "0"
      }
    })
  ]);

  if (!exam) {
    throw notFound("Không tìm thấy đề thi");
  }
  if (!question) {
    throw notFound("Không tìm thấy câu hỏi");
  }
  if (!question.is_approved) {
    throw badRequest("Câu hỏi chưa được duyệt");
  }
  if (existing) {
    throw conflict("Câu hỏi đã tồn tại trong đề thi");
  }

  const item = await prisma.exam_questions.create({
    data: {
      exam_id: Number(exam_id),
      question_id: Number(question_id),
      order_index: order_index !== undefined ? Number(order_index) : 0
    }
  });

  return sendSuccess(res, item, {
    status: 201,
    message: "Tạo câu hỏi trong đề thi thành công"
  });
};

exports.createMultipleExamQuestions = async (req, res) => {
  const examQuestionsData = req.body;
  const examIds = [...new Set(examQuestionsData.map((item) => Number(item.exam_id)))];
  const questionIds = [...new Set(examQuestionsData.map((item) => Number(item.question_id)))];

  const [exams, questions] = await Promise.all([
    prisma.exams.findMany({
      where: {
        id: { in: examIds },
        is_delete: "0"
      },
      select: { id: true }
    }),
    prisma.questions.findMany({
      where: {
        id: { in: questionIds },
        is_delete: "0"
      },
      select: {
        id: true,
        is_approved: true
      }
    })
  ]);

  const examSet = new Set(exams.map((e) => e.id));
  for (const examId of examIds) {
    if (!examSet.has(examId)) {
      throw notFound("Không tìm thấy đề thi");
    }
  }

  const questionMap = new Map(questions.map((q) => [q.id, q]));
  for (const qId of questionIds) {
    if (!questionMap.has(qId)) {
      throw notFound("Không tìm thấy câu hỏi");
    }
  }

  const unapprovedIds = [];
  for (const qId of questionIds) {
    const q = questionMap.get(qId);
    if (q && !q.is_approved) {
      unapprovedIds.push(qId);
    }
  }

  if (unapprovedIds.length > 0) {
    throw badRequest("Câu hỏi chưa được duyệt", unapprovedIds);
  }

  const existingInExam = await prisma.exam_questions.findMany({
    where: {
      OR: examQuestionsData.map((item) => ({
        exam_id: Number(item.exam_id),
        question_id: Number(item.question_id)
      })),
      is_delete: "0"
    }
  });

  if (existingInExam.length > 0) {
    throw conflict("Câu hỏi đã tồn tại trong đề thi");
  }

  const seen = new Set();
  for (const item of examQuestionsData) {
    const pair = `${item.exam_id}:${item.question_id}`;
    if (seen.has(pair)) {
      throw conflict("Câu hỏi đã tồn tại trong đề thi");
    }
    seen.add(pair);
  }

  const result = await prisma.exam_questions.createMany({
    data: examQuestionsData.map((item) => ({
      exam_id: Number(item.exam_id),
      question_id: Number(item.question_id),
      order_index: item.order_index !== undefined ? Number(item.order_index) : 0
    }))
  });

  return sendSuccess(res, result, {
    status: 201,
    message: `Đã thêm thành công ${result.count} câu hỏi vào đề thi`
  });
};

exports.updateExamQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.exam_questions.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy câu hỏi trong đề thi");
  }

  const { exam_id, question_id, order_index } = req.body;
  if (exam_id !== undefined) {
    const exam = await prisma.exams.findFirst({ where: { id: Number(exam_id), is_delete: "0" } });
    if (!exam) {
      throw notFound("Không tìm thấy đề thi");
    }
  }
  if (question_id !== undefined) {
    const question = await prisma.questions.findFirst({ where: { id: Number(question_id), is_delete: "0" } });
    if (!question) {
      throw notFound("Không tìm thấy câu hỏi");
    }
  }

  const updatedItem = await prisma.exam_questions.update({
    where: { id },
    data: {
      exam_id: exam_id !== undefined ? Number(exam_id) : undefined,
      question_id: question_id !== undefined ? Number(question_id) : undefined,
      order_index: order_index !== undefined ? Number(order_index) : undefined
    }
  });

  return sendSuccess(res, updatedItem, {
    message: "Cập nhật câu hỏi trong đề thi thành công"
  });
};

exports.deleteExamQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.exam_questions.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy câu hỏi trong đề thi");
  }

  const deletedItem = await prisma.exam_questions.update({
    where: { id },
    data: { is_delete: "1" }
  });

  return sendSuccess(res, deletedItem, {
    message: "Xóa câu hỏi trong đề thi thành công"
  });
};
