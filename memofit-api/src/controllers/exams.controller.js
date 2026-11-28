const prisma = require("../lib/prisma");
const { sendSuccess, notFound, badRequest } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");
const { STAFF_CONTENT } = require("../middleware/rbac.middleware");

exports.getExams = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const { search, sort = "desc" } = req.query;

  const whereClause = { is_delete: "0" };
  if (search) {
    whereClause.title = {
      contains: search,
      mode: "insensitive"
    };
  }

  const [exams, total] = await prisma.$transaction([
    prisma.exams.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: {
        created_at: sort === "asc" ? "asc" : "desc"
      }
    }),
    prisma.collections.count ? prisma.exams.count({ where: whereClause }) : prisma.exams.count({ where: whereClause })
  ]);

  return sendSuccess(res, exams, {
    meta: buildMeta(page, limit, total),
    message: "Lấy danh sách đề thi thành công"
  });
};

exports.getExam = async (req, res) => {
  const id = Number(req.params.id);
  const exam = await prisma.exams.findFirst({
    where: { id, is_delete: "0" },
    include: {
      exam_questions: {
        where: { is_delete: "0" },
        include: {
          questions: {
            include: {
              vocabularies: true
            }
          }
        }
      }
    }
  });

  if (!exam) {
    throw notFound("Không tìm thấy đề thi");
  }

  const isStaff = req.user && STAFF_CONTENT.includes(req.user.role);
  if (exam.exam_questions) {
    exam.exam_questions = exam.exam_questions
      .filter((eq) => eq.questions && eq.questions.is_delete === "0")
      .map((eq) => {
        if (isStaff) {
          return eq;
        }
        const { correct_answer, wrong_answers, explanation, vocabularies, ...sanitizedQuestion } = eq.questions;
        return {
          ...eq,
          questions: sanitizedQuestion
        };
      });
  }

  return sendSuccess(res, exam, {
    message: "Lấy thông tin đề thi thành công"
  });
};

exports.createExam = async (req, res) => {
  const { title, description, total_questions, time_limit_minutes, duration_minutes, passing_score } = req.body;
  const exam = await prisma.exams.create({
    data: {
      title,
      description: description || null,
      total_questions: Number(total_questions),
      time_limit_minutes: Number(time_limit_minutes),
      duration_minutes: duration_minutes !== undefined && duration_minutes !== null ? Number(duration_minutes) : null,
      passing_score: passing_score !== undefined && passing_score !== null ? Number(passing_score) : null
    }
  });
  return sendSuccess(res, exam, {
    status: 201,
    message: "Tạo đề thi thành công"
  });
};

exports.updateExam = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.exams.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy đề thi");
  }

  const { title, description, total_questions, time_limit_minutes, duration_minutes, passing_score } = req.body;
  const updatedExam = await prisma.exams.update({
    where: { id },
    data: {
      title: title !== undefined ? title : undefined,
      description: description !== undefined ? description : undefined,
      total_questions: total_questions !== undefined ? Number(total_questions) : undefined,
      time_limit_minutes: time_limit_minutes !== undefined ? Number(time_limit_minutes) : undefined,
      duration_minutes: duration_minutes !== undefined ? (duration_minutes === null ? null : Number(duration_minutes)) : undefined,
      passing_score: passing_score !== undefined ? (passing_score === null ? null : Number(passing_score)) : undefined
    }
  });

  return sendSuccess(res, updatedExam, {
    message: "Cập nhật đề thi thành công"
  });
};

exports.deleteExam = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.exams.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy đề thi");
  }

  const deletedExam = await prisma.exams.update({
    where: { id },
    data: { is_delete: "1" }
  });

  return sendSuccess(res, deletedExam, {
    message: "Xóa đề thi thành công"
  });
};

exports.submitExam = async (req, res) => {
  const examId = Number(req.params.id);
  const userId = req.user?.id || req.user?.userId;
  const { answers } = req.body;

  if (!Array.isArray(answers)) {
    throw badRequest("answers phải là một mảng");
  }

  const exam = await prisma.exams.findFirst({
    where: { id: examId, is_delete: "0" },
    include: {
      exam_questions: {
        where: { is_delete: "0" },
        include: { questions: true }
      }
    }
  });

  if (!exam) {
    throw notFound("Không tìm thấy đề thi");
  }

  const questionMap = new Map();
  exam.exam_questions.forEach((eq) => {
    if (eq.questions && eq.questions.is_delete === "0") {
      questionMap.set(eq.questions.id, eq.questions);
    }
  });

  const seenQuestions = new Set();
  const validAnswers = [];
  for (const ans of answers) {
    const qId = Number(ans.question_id);
    if (!seenQuestions.has(qId) && questionMap.has(qId)) {
      seenQuestions.add(qId);
      validAnswers.push({
        question_id: qId,
        user_answer: ans.user_answer !== undefined && ans.user_answer !== null ? String(ans.user_answer) : ""
      });
    }
  }

  let correctCount = 0;
  const resultsToCreate = [];
  for (const ans of validAnswers) {
    const q = questionMap.get(ans.question_id);
    const isCorrect = Boolean(
      q &&
      q.correct_answer &&
      ans.user_answer &&
      ans.user_answer.trim().toLowerCase() === q.correct_answer.trim().toLowerCase()
    );
    if (isCorrect) {
      correctCount += 1;
    }
    resultsToCreate.push({
      question_id: ans.question_id,
      vocabulary_id: q.vocabulary_id || null,
      user_answer: ans.user_answer,
      is_correct: isCorrect
    });
  }

  const total = questionMap.size;
  const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let cefrLevel = "B1";
  let estimatedToeic = 550;

  if (percent >= 90) {
    cefrLevel = "C2";
    estimatedToeic = 920;
  } else if (percent >= 80) {
    cefrLevel = "C1";
    estimatedToeic = 820;
  } else if (percent >= 65) {
    cefrLevel = "B2";
    estimatedToeic = 710;
  } else if (percent >= 45) {
    cefrLevel = "B1";
    estimatedToeic = 560;
  } else if (percent >= 25) {
    cefrLevel = "A2";
    estimatedToeic = 380;
  } else {
    cefrLevel = "A1";
    estimatedToeic = 210;
  }

  const session = await prisma.$transaction(async (tx) => {
    const createdSession = await tx.quiz_sessions.create({
      data: {
        user_id: userId ? Number(userId) : null,
        exam_id: examId,
        mode: "normal",
        ended_at: new Date(),
        results_data: {
          score_percent: percent,
          correct_count: correctCount,
          total_questions: total,
          cefr_level: cefrLevel,
          estimated_toeic: estimatedToeic
        }
      }
    });

    if (resultsToCreate.length > 0) {
      await tx.quiz_results.createMany({
        data: resultsToCreate.map((r) => ({
          session_id: createdSession.id,
          question_id: r.question_id,
          vocabulary_id: r.vocabulary_id,
          user_answer: r.user_answer,
          is_correct: r.is_correct
        }))
      });
    }

    return createdSession;
  });

  return sendSuccess(res, {
    exam_id: examId,
    score_percent: percent,
    correct_count: correctCount,
    total_questions: total,
    cefr_level: cefrLevel,
    estimated_toeic: estimatedToeic,
    session_id: session?.id || null
  }, {
    message: "Chấm điểm bài thi thành công"
  });
};
