const prisma = require('../../lib/prisma');
const analyticsService = require('../analytics.service');
const subscriptionGuard = require('../subscriptionGuard.service');
const errorAdaptive = require('../errorAdaptive.service');
const {
  upsertVocabularyProgress,
  getMasteredIntervalDays,
  getMaxIntervalDays
} = require('../sm2.service');
const { AppError, notFound, badRequest } = require('../../utils/apiResponse');
const { normalizeToken, normalizeSentence } = require('../../utils/textMetrics');
const { sanitizeQuestionForLearner } = require('./shared');

const gradePracticeAnswer = (question, answer) => {
  if (question.question_type === 'DICTATION') {
    throw badRequest('Chế độ nghe chép chính tả đã ngừng hỗ trợ');
  }

  if (question.question_type === 'COLLOCATION_MATCHING') {
    const pairs = Array.isArray(question.metadata?.pairs) ? question.metadata.pairs : [];
    const submittedPairs = Array.isArray(answer) ? answer : [];
    const isCorrect =
      pairs.length > 0 &&
      submittedPairs.length === pairs.length &&
      pairs.every((expectedPair) =>
        submittedPairs.some(
          (p) =>
            normalizeToken(p.left) === normalizeToken(expectedPair.left) &&
            normalizeToken(p.right) === normalizeToken(expectedPair.right)
        )
      );
    return { isCorrect, normalizedUserAnswer: JSON.stringify(submittedPairs) };
  }

  if (question.question_type === 'GAP_FILL_AUDIO') {
    const expectedAnswers = Array.isArray(question.metadata?.answers)
      ? question.metadata.answers
      : String(question.correct_answer || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const submitted = Array.isArray(answer)
      ? answer.map((s) => normalizeToken(s))
      : String(answer || '')
          .split(',')
          .map((s) => normalizeToken(s));
    const isCorrect =
      expectedAnswers.length > 0 &&
      submitted.length === expectedAnswers.length &&
      expectedAnswers.every((exp, idx) => normalizeToken(exp) === submitted[idx]);
    return { isCorrect, normalizedUserAnswer: submitted.join(', ') };
  }

  if (question.question_type === 'SENTENCE_BUILDING') {
    const userSentence = Array.isArray(answer) ? answer.join(' ') : String(answer || '');
    const normalizedUserAnswer = userSentence.trim();
    return {
      isCorrect: normalizeSentence(userSentence) === normalizeSentence(question.correct_answer),
      normalizedUserAnswer
    };
  }

  const userStr = String(answer || '');
  return {
    isCorrect: normalizeSentence(userStr) === normalizeSentence(question.correct_answer),
    normalizedUserAnswer: userStr.trim()
  };
};

exports.listPracticeExercises = async (userId, query = {}, isStaff = false) => {
  const context = await subscriptionGuard.getUserAccessContext(userId);
  const where = {
    is_delete: '0',
    question_type: { not: 'DICTATION' },
    ...(query.includeUnapproved === 'true' && isStaff ? {} : { is_approved: true })
  };

  if (query.skill) where.skill = query.skill;
  if (query.part) where.toeic_part = query.part;
  if (query.collectionId) where.collection_id = Number(query.collectionId);
  if (query.cefrLevel) where.cefr_level = query.cefrLevel;
  if (query.onlyReference === 'true') where.is_reference = true;

  const items = await prisma.questions.findMany({
    where,
    include: {
      passage: {
        select: { id: true, title: true, content: true, level: true, audio_url: true, passage_type: true, sections: true }
      },
      collection: {
        select: { id: true, title: true, cefr_level: true }
      },
      vocabularies: {
        select: { id: true, word: true, pos: true, ipa: true, meaning: true }
      },
      exam_questions: {
        where: { is_delete: '0' },
        select: {
          order_index: true,
          exams: {
            select: { id: true, title: true, exam_type: true, access_tier: true }
          }
        }
      }
    },
    orderBy: [{ toeic_part: 'asc' }, { id: 'asc' }]
  });

  const questionIds = items.map((q) => q.id);
  const latestAttemptMap = new Map();
  if (userId && questionIds.length > 0) {
    const attempts = await prisma.practice_attempts.findMany({
      where: {
        user_id: Number(userId),
        question_id: { in: questionIds }
      },
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      select: { question_id: true, is_correct: true }
    });
    for (const row of attempts) {
      if (row.question_id && !latestAttemptMap.has(row.question_id)) {
        latestAttemptMap.set(row.question_id, Boolean(row.is_correct));
      }
    }
  }

  const normalizedItems = items.map((q) => {
    const { exam_questions, ...rest } = q;
    const partExam =
      (exam_questions || []).find((eq) => eq.exams?.exam_type === 'PART_PRACTICE')?.exams ||
      (exam_questions || [])[0]?.exams ||
      null;
    const hasAttempt = latestAttemptMap.has(q.id);
    return {
      ...rest,
      exam: partExam,
      isAttempted: hasAttempt,
      lastIsCorrect: hasAttempt ? latestAttemptMap.get(q.id) : null
    };
  });

  return {
    accessContext: context,
    items: isStaff ? normalizedItems : normalizedItems.map((q) => sanitizeQuestionForLearner(q, context.isPro))
  };
};

exports.submitPracticeExercise = async (userId, questionId, payload) => {
  const uid = Number(userId);
  const qid = Number(questionId);
  const question = await prisma.questions.findFirst({
    where: { id: qid, is_delete: '0', is_approved: true },
    include: {
      passage: true,
      vocabularies: true
    }
  });

  if (!question) {
    throw notFound('Không tìm thấy câu hỏi luyện tập');
  }

  const practiceMenuKey = String(question.skill || '').toUpperCase() === 'LISTENING' ? 'listening' : 'reading';
  const accessContext = await subscriptionGuard.assertTierAccess(uid, question.access_tier);
  if (
    accessContext.role !== 'ADMIN' &&
    accessContext.role !== 'SUPER_ADMIN' &&
    accessContext.role !== 'MODERATOR' &&
    !accessContext.enabledMenus.includes(practiceMenuKey)
  ) {
    throw new AppError(403, 'MENU_DISABLED', 'Tính năng này hiện chưa được bật cho gói hoặc tài khoản của bạn');
  }

  const { isCorrect, normalizedUserAnswer } = gradePracticeAnswer(question, payload.answer);
  const responseMs = payload.responseTimeMs || 0;
  const sm2Score = isCorrect ? (responseMs < 4000 ? 5 : responseMs < 9000 ? 4 : 3) : 1;

  const [masteredIntervalDays, maxIntervalDays] = await Promise.all([
    getMasteredIntervalDays(),
    getMaxIntervalDays()
  ]);

  await prisma.$transaction(async (tx) => {
    await tx.practice_attempts.create({
      data: {
        user_id: uid,
        skill: String(question.skill || 'READING').toUpperCase(),
        toeic_part: question.toeic_part || null,
        topic_id: question.topic_id || null,
        question_id: qid,
        is_correct: isCorrect,
        score: isCorrect ? 100 : 0
      }
    });

    if (!isCorrect) {
      const errorPattern = question.grammar_point || `Sai dạng bài ${question.toeic_part || question.question_type}`;
      await errorAdaptive.logUserError(
        {
          userId: uid,
          skill: question.skill || 'READING',
          toeicPart: question.toeic_part,
          errorCategory: question.skill === 'LISTENING' ? 'LISTENING' : 'GRAMMAR',
          errorPattern,
          sourceType: 'QUIZ',
          questionId: question.id,
          vocabularyId: question.vocabulary_id,
          detail: {
            userAnswer: normalizedUserAnswer,
            correctAnswer: question.correct_answer
          }
        },
        tx
      );
    }

    if (question.vocabulary_id) {
      await upsertVocabularyProgress(tx, {
        userId: uid,
        vocabularyId: question.vocabulary_id,
        quality: sm2Score,
        masteredIntervalDays,
        maxIntervalDays
      });
    }

    await analyticsService.recordDailyActivity(
      uid,
      {
        wordsLearned: isCorrect ? 1 : 0,
        studyTimeSeconds: Number(payload.studyTimeSeconds || 0)
      },
      tx
    );
  });

  return {
    questionId: question.id,
    questionType: question.question_type,
    isCorrect,
    correctAnswer: question.correct_answer,
    explanation: question.explanation,
    transcript: question.transcript,
    passageContent: question.passage?.content || null
  };
};
