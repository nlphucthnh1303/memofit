const prisma = require('../lib/prisma');
const subscriptionGuard = require('./subscriptionGuard.service');
const { TOEIC_PART_QUESTION_COUNTS } = require('./toeic/shared');
const { notFound, badRequest } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

const CEFR_TOEIC_BANDS = [
  { minPercent: 90, cefrLevel: 'C2', estimatedToeic: 920 },
  { minPercent: 80, cefrLevel: 'C1', estimatedToeic: 820 },
  { minPercent: 65, cefrLevel: 'B2', estimatedToeic: 710 },
  { minPercent: 45, cefrLevel: 'B1', estimatedToeic: 560 },
  { minPercent: 25, cefrLevel: 'A2', estimatedToeic: 380 },
  { minPercent: 0, cefrLevel: 'A1', estimatedToeic: 210 }
];

const PASSAGE_PUBLIC_SELECT = {
  id: true,
  title: true,
  content: true,
  level: true,
  audio_url: true,
  passage_type: true,
  sections: true
};

const EXAM_QUESTION_INCLUDE = {
  where: { is_delete: '0' },
  orderBy: [{ order_index: 'asc' }, { id: 'asc' }],
  include: {
    questions: {
      include: {
        passage: { select: PASSAGE_PUBLIC_SELECT },
        vocabularies: true
      }
    }
  }
};

const getActiveExamQuestions = (exam) =>
  (exam.exam_questions || []).filter((eq) => eq.questions && eq.questions.is_delete === '0');

const normalizeAnswerText = (value) =>
  value !== undefined && value !== null ? String(value).trim() : '';

const isAnswerMatch = (userAnswer, correctAnswer) =>
  Boolean(
    correctAnswer &&
      userAnswer &&
      normalizeAnswerText(userAnswer).toLowerCase() === normalizeAnswerText(correctAnswer).toLowerCase()
  );

const buildReviewItems = (activeExamQuestions, answerMap) =>
  activeExamQuestions.map((eq, index) => {
    const q = eq.questions;
    const saved = answerMap.get(q.id);
    const userAnswer = saved ? saved.user_answer : '';
    const isCorrect = saved ? Boolean(saved.is_correct) : isAnswerMatch(userAnswer, q.correct_answer);
    return {
      question_id: q.id,
      order_index: eq.order_index ?? index + 1,
      toeic_part: q.toeic_part || null,
      skill: q.skill || null,
      question_type: q.question_type,
      question_text: q.question_text,
      options: q.options || [],
      audio_url: q.audio_url || null,
      image_url: q.image_url || null,
      metadata: q.metadata || null,
      passage: q.passage || null,
      user_answer: userAnswer,
      correct_answer: q.correct_answer || null,
      is_correct: isCorrect,
      explanation: q.explanation || null,
      transcript: q.transcript || null
    };
  });

const buildPartBreakdown = (reviewItems, fallbackPart = null) => {
  const partMap = new Map();
  for (const item of reviewItems) {
    const partKey = item.toeic_part || fallbackPart || 'GENERAL';
    const current = partMap.get(partKey) || { part: partKey, total: 0, correct: 0 };
    current.total += 1;
    if (item.is_correct) current.correct += 1;
    partMap.set(partKey, current);
  }
  return Array.from(partMap.values()).map((entry) => ({
    ...entry,
    percent: entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0
  }));
};

const validateExamPartCount = (examType, toeicPart, totalQuestions) => {
  if (examType === 'PART_PRACTICE' && toeicPart && TOEIC_PART_QUESTION_COUNTS[toeicPart]) {
    const expected = TOEIC_PART_QUESTION_COUNTS[toeicPart];
    if (Number(totalQuestions) !== expected) {
      throw badRequest(`Đề luyện ${toeicPart} bắt buộc có đúng ${expected} câu hỏi`);
    }
  }
};

const resolveExamBand = (percent) => {
  const matched = CEFR_TOEIC_BANDS.find((band) => percent >= band.minPercent);
  return matched || { cefrLevel: 'A1', estimatedToeic: 210 };
};

exports.getExams = async (query = {}, isStaff = false, userId = null) => {
  const { page, limit, skip, take } = parsePagination(query);
  const { search, sort = 'desc', exam_type, skill, toeic_part, status, access_tier } = query;

  const baseWhereClause = { is_delete: '0' };
  if (!isStaff) {
    baseWhereClause.status = 'PUBLISHED';
  } else if (status) {
    baseWhereClause.status = status;
  }
  if (exam_type) baseWhereClause.exam_type = exam_type;
  if (skill) baseWhereClause.skill = skill;
  if (toeic_part) baseWhereClause.toeic_part = toeic_part;
  if (search) baseWhereClause.title = { contains: search, mode: 'insensitive' };

  const whereClause = access_tier ? { ...baseWhereClause, access_tier } : baseWhereClause;

  const [rawItems, total, tierGroups] = await prisma.$transaction([
    prisma.exams.findMany({
      where: whereClause,
      skip,
      take,
      include: {
        _count: { select: { exam_questions: { where: { is_delete: '0', questions: { is_delete: '0' } } } } }
      },
      orderBy: { created_at: sort === 'asc' ? 'asc' : 'desc' }
    }),
    prisma.exams.count({ where: whereClause }),
    prisma.exams.groupBy({
      by: ['access_tier'],
      where: baseWhereClause,
      _count: true
    })
  ]);

  const latestAttemptByExam = new Map();
  if (userId && rawItems.length > 0) {
    const examIds = rawItems.map((item) => item.id);
    const sessions = await prisma.quiz_sessions.findMany({
      where: {
        user_id: Number(userId),
        exam_id: { in: examIds },
        is_delete: '0',
        ended_at: { not: null }
      },
      orderBy: [{ ended_at: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        exam_id: true,
        ended_at: true,
        results_data: true
      }
    });
    for (const session of sessions) {
      if (session.exam_id && !latestAttemptByExam.has(session.exam_id)) {
        const rd = session.results_data && typeof session.results_data === 'object' ? session.results_data : {};
        latestAttemptByExam.set(session.exam_id, {
          session_id: session.id,
          score_percent: Number(rd.score_percent ?? 0),
          correct_count: Number(rd.correct_count ?? 0),
          total_questions: Number(rd.total_questions ?? 0),
          cefr_level: rd.cefr_level || 'A1',
          estimated_toeic: Number(rd.estimated_toeic ?? 210),
          ended_at: session.ended_at
        });
      }
    }
  }

  let freeCount = 0;
  let proCount = 0;
  for (const row of tierGroups) {
    if (String(row.access_tier || '').toUpperCase() === 'PRO') {
      proCount += row._count;
    } else {
      freeCount += row._count;
    }
  }

  const items = rawItems.map(({ _count, ...exam }) => ({
    ...exam,
    linked_questions_count: _count?.exam_questions ?? 0,
    latest_attempt: latestAttemptByExam.get(exam.id) || null
  }));

  return {
    items,
    meta: {
      ...buildMeta(page, limit, total),
      tier_counts: {
        ALL: freeCount + proCount,
        FREE: freeCount,
        PRO: proCount
      }
    }
  };
};

const assertExamAccessible = async (exam, userId, isStaff) => {
  if (!exam) {
    throw notFound('Không tìm thấy đề thi');
  }
  if (!isStaff) {
    if (exam.status === 'DRAFT') {
      throw notFound('Không tìm thấy đề thi');
    }
    await subscriptionGuard.assertTierAccess(userId, exam.access_tier);
  }
};

exports.getExamById = async (id, userId, isStaff = false) => {
  const exam = await prisma.exams.findFirst({
    where: { id: Number(id), is_delete: '0' },
    include: { exam_questions: EXAM_QUESTION_INCLUDE }
  });

  await assertExamAccessible(exam, userId, isStaff);

  exam.exam_questions = getActiveExamQuestions(exam).map((eq) => {
    if (isStaff) return eq;
    const { correct_answer, wrong_answers, explanation, transcript, vocabularies, ...sanitizedQuestion } = eq.questions;
    return { ...eq, questions: sanitizedQuestion };
  });

  return exam;
};

exports.createExam = async (body) => {
  const {
    title,
    description,
    exam_type = 'FULL_MOCK',
    skill = null,
    toeic_part = null,
    status = 'DRAFT',
    access_tier = 'FREE',
    total_questions,
    time_limit_minutes,
    duration_minutes,
    passing_score
  } = body;

  validateExamPartCount(exam_type, toeic_part, total_questions);

  return prisma.exams.create({
    data: {
      title,
      description: description || null,
      exam_type,
      skill: skill || null,
      toeic_part: toeic_part || null,
      status,
      access_tier,
      total_questions: Number(total_questions),
      time_limit_minutes: Number(time_limit_minutes),
      duration_minutes: duration_minutes !== undefined && duration_minutes !== null ? Number(duration_minutes) : null,
      passing_score: passing_score !== undefined && passing_score !== null ? Number(passing_score) : null
    }
  });
};

exports.updateExam = async (id, body) => {
  const eid = Number(id);
  const existing = await prisma.exams.findFirst({ where: { id: eid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy đề thi');
  }

  const {
    title,
    description,
    exam_type,
    skill,
    toeic_part,
    status,
    access_tier,
    total_questions,
    time_limit_minutes,
    duration_minutes,
    passing_score
  } = body;

  validateExamPartCount(
    exam_type !== undefined ? exam_type : existing.exam_type,
    toeic_part !== undefined ? toeic_part : existing.toeic_part,
    total_questions !== undefined ? total_questions : existing.total_questions
  );

  return prisma.exams.update({
    where: { id: eid },
    data: {
      title: title !== undefined ? title : undefined,
      description: description !== undefined ? description : undefined,
      exam_type: exam_type !== undefined ? exam_type : undefined,
      skill: skill !== undefined ? skill : undefined,
      toeic_part: toeic_part !== undefined ? toeic_part : undefined,
      status: status !== undefined ? status : undefined,
      access_tier: access_tier !== undefined ? access_tier : undefined,
      total_questions: total_questions !== undefined ? Number(total_questions) : undefined,
      time_limit_minutes: time_limit_minutes !== undefined ? Number(time_limit_minutes) : undefined,
      duration_minutes:
        duration_minutes !== undefined ? (duration_minutes === null ? null : Number(duration_minutes)) : undefined,
      passing_score: passing_score !== undefined ? (passing_score === null ? null : Number(passing_score)) : undefined
    }
  });
};

exports.deleteExam = async (id) => {
  const eid = Number(id);
  const existing = await prisma.exams.findFirst({ where: { id: eid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy đề thi');
  }

  return prisma.exams.update({ where: { id: eid }, data: { is_delete: '1' } });
};

exports.submitExam = async (examId, userId, answers, isStaff = false, timeSpentSeconds = null) => {
  if (!Array.isArray(answers)) {
    throw badRequest('answers phải là một mảng');
  }

  const eid = Number(examId);
  const exam = await prisma.exams.findFirst({
    where: { id: eid, is_delete: '0' },
    include: { exam_questions: EXAM_QUESTION_INCLUDE }
  });

  await assertExamAccessible(exam, userId, isStaff);

  const activeExamQuestions = getActiveExamQuestions(exam);
  const questionMap = new Map();
  activeExamQuestions.forEach((eq) => {
    questionMap.set(eq.questions.id, eq.questions);
  });

  const seenQuestions = new Set();
  const validAnswers = [];
  for (const ans of answers) {
    const qId = Number(ans.question_id);
    if (!seenQuestions.has(qId) && questionMap.has(qId)) {
      seenQuestions.add(qId);
      validAnswers.push({
        question_id: qId,
        user_answer: ans.user_answer !== undefined && ans.user_answer !== null ? String(ans.user_answer) : ''
      });
    }
  }

  let correctCount = 0;
  const resultsToCreate = [];
  const answerMap = new Map();
  for (const ans of validAnswers) {
    const q = questionMap.get(ans.question_id);
    const isCorrect = isAnswerMatch(ans.user_answer, q?.correct_answer);
    if (isCorrect) correctCount += 1;
    const record = {
      question_id: ans.question_id,
      vocabulary_id: q.vocabulary_id || null,
      user_answer: ans.user_answer,
      is_correct: isCorrect
    };
    resultsToCreate.push(record);
    answerMap.set(ans.question_id, record);
  }

  const reviewItems = buildReviewItems(activeExamQuestions, answerMap);
  const partBreakdown = buildPartBreakdown(reviewItems, exam.toeic_part);
  const total = activeExamQuestions.length;
  const answeredCount = validAnswers.filter((a) => a.user_answer.trim().length > 0).length;
  const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const { cefrLevel, estimatedToeic } = resolveExamBand(percent);
  const parsedDuration =
    timeSpentSeconds !== undefined && timeSpentSeconds !== null && Number.isFinite(Number(timeSpentSeconds))
      ? Math.max(0, Math.round(Number(timeSpentSeconds)))
      : null;
  const endedAt = new Date();

  const session = await prisma.$transaction(async (tx) => {
    const createdSession = await tx.quiz_sessions.create({
      data: {
        user_id: userId ? Number(userId) : null,
        exam_id: eid,
        mode: 'normal',
        ended_at: endedAt,
        results_data: {
          score_percent: percent,
          correct_count: correctCount,
          answered_count: answeredCount,
          total_questions: total,
          cefr_level: cefrLevel,
          estimated_toeic: estimatedToeic,
          time_spent_seconds: parsedDuration,
          part_breakdown: partBreakdown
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

  return {
    exam_id: eid,
    exam_title: exam.title,
    exam_type: exam.exam_type,
    toeic_part: exam.toeic_part,
    score_percent: percent,
    correct_count: correctCount,
    answered_count: answeredCount,
    total_questions: total,
    cefr_level: cefrLevel,
    estimated_toeic: estimatedToeic,
    time_spent_seconds: parsedDuration,
    ended_at: endedAt,
    session_id: session?.id || null,
    part_breakdown: partBreakdown,
    review_items: reviewItems
  };
};

exports.getExamSessionReview = async (examId, sessionId, userId, isStaff = false) => {
  const eid = Number(examId);
  const sid = Number(sessionId);

  const exam = await prisma.exams.findFirst({
    where: { id: eid, is_delete: '0' },
    include: { exam_questions: EXAM_QUESTION_INCLUDE }
  });

  await assertExamAccessible(exam, userId, isStaff);

  const session = await prisma.quiz_sessions.findFirst({
    where: { id: sid, exam_id: eid, is_delete: '0' },
    include: {
      quiz_results: {
        where: { is_delete: '0' }
      }
    }
  });

  if (!session || (!isStaff && Number(session.user_id) !== Number(userId))) {
    throw notFound('Không tìm thấy kết quả bài thi');
  }

  const answerMap = new Map();
  for (const r of session.quiz_results || []) {
    if (r.question_id && !answerMap.has(r.question_id)) {
      answerMap.set(r.question_id, {
        user_answer: r.user_answer || '',
        is_correct: Boolean(r.is_correct)
      });
    }
  }

  const activeExamQuestions = getActiveExamQuestions(exam);
  const reviewItems = buildReviewItems(activeExamQuestions, answerMap);
  const partBreakdown = buildPartBreakdown(reviewItems, exam.toeic_part);
  const total = activeExamQuestions.length;
  const correctCount = reviewItems.filter((item) => item.is_correct).length;
  const answeredCount = reviewItems.filter((item) => item.user_answer.trim().length > 0).length;
  const rd = session.results_data && typeof session.results_data === 'object' ? session.results_data : {};
  const percent = rd.score_percent !== undefined ? Number(rd.score_percent) : total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const band = resolveExamBand(percent);

  return {
    exam_id: eid,
    exam_title: exam.title,
    exam_type: exam.exam_type,
    toeic_part: exam.toeic_part,
    score_percent: percent,
    correct_count: rd.correct_count !== undefined ? Number(rd.correct_count) : correctCount,
    answered_count: rd.answered_count !== undefined ? Number(rd.answered_count) : answeredCount,
    total_questions: total,
    cefr_level: rd.cefr_level || band.cefrLevel,
    estimated_toeic: rd.estimated_toeic !== undefined ? Number(rd.estimated_toeic) : band.estimatedToeic,
    time_spent_seconds: rd.time_spent_seconds ?? null,
    ended_at: session.ended_at,
    session_id: session.id,
    part_breakdown: Array.isArray(rd.part_breakdown) ? rd.part_breakdown : partBreakdown,
    review_items: reviewItems
  };
};
