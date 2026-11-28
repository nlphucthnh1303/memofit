const prisma = require('../lib/prisma');
const aiService = require('./ai.service');
const analyticsService = require('./analytics.service');
const subscriptionGuard = require('./subscriptionGuard.service');
const errorAdaptive = require('./errorAdaptive.service');
const {
  calculateSM2,
  getMasteredIntervalDays,
  getMaxIntervalDays,
  INITIAL_EASE_FACTOR
} = require('./sm2.service');
const { notFound, badRequest } = require('../utils/apiResponse');

const normalizeToken = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, '')
    .trim();

const normalizeSentence = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const computeDictationDiff = (expectedText, userText) => {
  const expectedRaw = String(expectedText || '').trim().split(/\s+/).filter(Boolean);
  const actualRaw = String(userText || '').trim().split(/\s+/).filter(Boolean);
  const expectedNorm = expectedRaw.map(normalizeToken);
  const actualNorm = actualRaw.map(normalizeToken);

  const m = expectedNorm.length;
  const n = actualNorm.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = expectedNorm[i - 1] === actualNorm[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  const diff = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && expectedNorm[i - 1] === actualNorm[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      diff.push({ expected: expectedRaw[i - 1], actual: actualRaw[j - 1], status: 'correct' });
      i -= 1;
      j -= 1;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      diff.push({ expected: expectedRaw[i - 1], actual: actualRaw[j - 1], status: 'wrong' });
      i -= 1;
      j -= 1;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      diff.push({ expected: expectedRaw[i - 1], actual: '', status: 'missing' });
      i -= 1;
    } else {
      diff.push({ expected: '', actual: actualRaw[j - 1], status: 'extra' });
      j -= 1;
    }
  }

  diff.reverse();
  const distance = dp[m][n];
  const maxLen = Math.max(m, n, 1);
  const accuracyPercent = Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100));
  const missedWords = diff.filter((d) => d.status === 'missing' || d.status === 'wrong').map((d) => d.expected).filter(Boolean);

  return {
    distance,
    accuracyPercent,
    isExact: distance === 0,
    isPassed: accuracyPercent >= 85,
    diff,
    missedWords
  };
};

const analyzeKeywordUsage = (text, targetKeywords = []) => {
  const cleanKeywords = Array.isArray(targetKeywords)
    ? targetKeywords.map((k) => String(k).trim()).filter(Boolean)
    : [];
  const usedKeywords = cleanKeywords.filter((kw) => {
    const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = kw.includes(' ')
      ? new RegExp(`\\b${escaped}\\b`, 'i')
      : new RegExp(`\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b`, 'i');
    return pattern.test(text || '');
  });
  return { targetKeywords: cleanKeywords, usedKeywords };
};

const sanitizeQuestionForLearner = (question, isPro) => {
  const isLocked = String(question.access_tier || 'FREE').toUpperCase() === 'PRO' && !isPro;
  if (isLocked) {
    return {
      id: question.id,
      skill: question.skill,
      toeic_part: question.toeic_part,
      cefr_level: question.cefr_level,
      grammar_point: question.grammar_point,
      question_type: question.question_type,
      access_tier: question.access_tier,
      collection_id: question.collection_id,
      isLocked: true,
      question_text: 'Nội dung nâng cao dành cho tài khoản PRO'
    };
  }

  const { correct_answer, wrong_answers, explanation, ...rest } = question;
  return {
    ...rest,
    isLocked: false
  };
};

exports.computeDictationDiff = computeDictationDiff;

const formatFoundationVocab = (v, isLocked) => {
  const base = {
    id: v.id,
    collection_id: v.collection_id,
    lesson_id: v.lesson_id,
    word: v.word,
    pos: v.pos,
    ipa: v.ipa,
    meaning: v.meaning,
    image_url: v.image_url || null
  };
  if (isLocked) return base;
  return {
    ...base,
    audio_url: v.audio_url,
    example_sentence: v.example_sentence,
    example_meaning: v.example_meaning,
    collocations: v.collocations,
    progress: v.user_vocabulary_progress?.[0] || null
  };
};

exports.getFoundationModules = async (userId, isStaff = false) => {
  const context = await subscriptionGuard.getUserAccessContext(userId);
  const progressInclude = userId
    ? {
        user_vocabulary_progress: {
          where: { user_id: Number(userId), is_delete: '0' },
          take: 1
        }
      }
    : false;

  const [topics, rawUnits] = await Promise.all([
    prisma.collections.findMany({
      where: {
        is_delete: '0',
        is_public: true,
        skill_category: 'FOUNDATION'
      },
      include: {
        vocabularies: {
          where: { is_delete: '0' },
          orderBy: { id: 'asc' },
          include: progressInclude
        },
        questions: {
          where: {
            is_delete: '0',
            is_approved: true,
            skill: 'FOUNDATION'
          },
          orderBy: { id: 'asc' }
        }
      },
      orderBy: { id: 'asc' }
    }),
    prisma.foundation_units.findMany({
      where: { is_delete: '0' },
      include: {
        collection: {
          include: {
            questions: {
              where: {
                is_delete: '0',
                is_approved: true,
                skill: 'FOUNDATION'
              },
              orderBy: { id: 'asc' }
            }
          }
        },
        lessons: {
          where: { is_delete: '0' },
          orderBy: [{ lesson_number: 'asc' }, { order_index: 'asc' }, { id: 'asc' }],
          include: {
            vocabularies: {
              where: { is_delete: '0' },
              orderBy: { id: 'asc' },
              include: progressInclude
            }
          }
        }
      },
      orderBy: [{ unit_number: 'asc' }, { order_index: 'asc' }, { id: 'asc' }]
    })
  ]);

  const units = rawUnits.map((unit) => {
    const unitLocked = !isStaff && String(unit.access_tier || 'FREE').toUpperCase() === 'PRO' && !context.isPro;
    const lessons = unit.lessons.map((lesson) => {
      const lessonLocked =
        unitLocked || (!isStaff && String(lesson.access_tier || 'FREE').toUpperCase() === 'PRO' && !context.isPro);
      const totalVocabularies = lesson.vocabularies.length;
      const masteredCount = lesson.vocabularies.filter(
        (v) => v.user_vocabulary_progress?.[0]?.status === 'mastered'
      ).length;
      return {
        id: lesson.id,
        unit_id: lesson.unit_id,
        lesson_number: lesson.lesson_number,
        title: lesson.title,
        topic_summary: lesson.topic_summary,
        image_url: lesson.image_url,
        access_tier: lesson.access_tier,
        order_index: lesson.order_index,
        isLocked: lessonLocked,
        totalVocabularies,
        masteredCount,
        vocabularies: lessonLocked
          ? lesson.vocabularies.slice(0, 2).map((v) => formatFoundationVocab(v, true))
          : lesson.vocabularies.map((v) => formatFoundationVocab(v, false))
      };
    });

    const totalVocabularies = lessons.reduce((sum, l) => sum + l.totalVocabularies, 0);
    const masteredCount = lessons.reduce((sum, l) => sum + l.masteredCount, 0);
    const col = unit.collection;

    return {
      id: unit.id,
      collection_id: unit.collection_id,
      unit_number: unit.unit_number,
      title: unit.title,
      description: unit.description,
      cefr_level: unit.cefr_level,
      access_tier: unit.access_tier,
      image_url: unit.image_url,
      order_index: unit.order_index,
      isLocked: unitLocked,
      totalLessons: lessons.length,
      totalVocabularies,
      masteredCount,
      grammar_notes: unitLocked || !col ? [] : Array.isArray(col.grammar_notes) ? col.grammar_notes : [],
      exercises:
        unitLocked || !col ? [] : col.questions.map((q) => sanitizeQuestionForLearner(q, context.isPro || isStaff)),
      lessons
    };
  });

  return {
    accessContext: context,
    units,
    topics: topics.map((topic) => {
      const isLocked = !isStaff && String(topic.access_tier || 'FREE').toUpperCase() === 'PRO' && !context.isPro;
      const masteredCount = topic.vocabularies.filter(
        (v) => v.user_vocabulary_progress?.[0]?.status === 'mastered'
      ).length;

      return {
        id: topic.id,
        title: topic.title,
        description: topic.description,
        cefr_level: topic.cefr_level,
        access_tier: topic.access_tier,
        isLocked,
        totalVocabularies: topic.vocabularies.length,
        masteredCount,
        grammar_notes: isLocked ? [] : Array.isArray(topic.grammar_notes) ? topic.grammar_notes : [],
        vocabularies: isLocked
          ? topic.vocabularies.slice(0, 2).map((v) => formatFoundationVocab(v, true))
          : topic.vocabularies.map((v) => formatFoundationVocab(v, false)),
        exercises: isLocked ? [] : topic.questions.map((q) => sanitizeQuestionForLearner(q, context.isPro || isStaff))
      };
    })
  };
};

exports.getFoundationLessonById = async (userId, lessonId, isStaff = false) => {
  const id = Number(lessonId);
  const progressInclude = userId
    ? {
        user_vocabulary_progress: {
          where: { user_id: Number(userId), is_delete: '0' },
          take: 1
        }
      }
    : false;

  const lesson = await prisma.foundation_lessons.findFirst({
    where: { id, is_delete: '0' },
    include: {
      unit: true,
      vocabularies: {
        where: { is_delete: '0' },
        orderBy: { id: 'asc' },
        include: progressInclude
      }
    }
  });

  if (!lesson || !lesson.unit || lesson.unit.is_delete === '1') {
    throw notFound('Không tìm thấy bài học từ vựng');
  }

  const effectiveTier =
    lesson.unit.access_tier === 'PRO' || lesson.access_tier === 'PRO' ? 'PRO' : 'FREE';
  if (!isStaff && effectiveTier === 'PRO') {
    await subscriptionGuard.assertTierAccess(userId, 'PRO');
  }

  const masteredCount = lesson.vocabularies.filter(
    (v) => v.user_vocabulary_progress?.[0]?.status === 'mastered'
  ).length;

  return {
    id: lesson.id,
    unit_id: lesson.unit_id,
    lesson_number: lesson.lesson_number,
    title: lesson.title,
    topic_summary: lesson.topic_summary,
    image_url: lesson.image_url,
    access_tier: effectiveTier,
    isLocked: false,
    totalVocabularies: lesson.vocabularies.length,
    masteredCount,
    unit: {
      id: lesson.unit.id,
      unit_number: lesson.unit.unit_number,
      title: lesson.unit.title,
      cefr_level: lesson.unit.cefr_level,
      collection_id: lesson.unit.collection_id
    },
    vocabularies: lesson.vocabularies.map((v) => formatFoundationVocab(v, false))
  };
};

exports.createFoundationUnit = async (payload) => {
  return prisma.foundation_units.create({
    data: {
      collection_id: payload.collection_id ? Number(payload.collection_id) : null,
      unit_number: Number(payload.unit_number || 1),
      title: payload.title,
      description: payload.description || null,
      cefr_level: payload.cefr_level || 'A2',
      access_tier: payload.access_tier || 'FREE',
      image_url: payload.image_url || null,
      order_index: Number(payload.order_index ?? payload.unit_number ?? 1),
      is_delete: '0'
    }
  });
};

exports.updateFoundationUnit = async (unitId, payload) => {
  const id = Number(unitId);
  const existing = await prisma.foundation_units.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) throw notFound('Không tìm thấy Unit nền tảng');
  return prisma.foundation_units.update({
    where: { id },
    data: {
      ...(payload.collection_id !== undefined && {
        collection_id: payload.collection_id ? Number(payload.collection_id) : null
      }),
      ...(payload.unit_number !== undefined && { unit_number: Number(payload.unit_number) }),
      ...(payload.title !== undefined && { title: payload.title }),
      ...(payload.description !== undefined && { description: payload.description }),
      ...(payload.cefr_level !== undefined && { cefr_level: payload.cefr_level }),
      ...(payload.access_tier !== undefined && { access_tier: payload.access_tier }),
      ...(payload.image_url !== undefined && { image_url: payload.image_url }),
      ...(payload.order_index !== undefined && { order_index: Number(payload.order_index) })
    }
  });
};

exports.deleteFoundationUnit = async (unitId) => {
  const id = Number(unitId);
  const existing = await prisma.foundation_units.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) throw notFound('Không tìm thấy Unit nền tảng');
  return prisma.foundation_units.update({ where: { id }, data: { is_delete: '1' } });
};

exports.createFoundationLesson = async (payload) => {
  const unit = await prisma.foundation_units.findFirst({
    where: { id: Number(payload.unit_id), is_delete: '0' }
  });
  if (!unit) throw notFound('Không tìm thấy Unit chứa Lesson này');
  return prisma.foundation_lessons.create({
    data: {
      unit_id: unit.id,
      lesson_number: Number(payload.lesson_number || 1),
      title: payload.title,
      topic_summary: payload.topic_summary || null,
      image_url: payload.image_url || null,
      order_index: Number(payload.order_index ?? payload.lesson_number ?? 1),
      access_tier: payload.access_tier || unit.access_tier || 'FREE',
      is_delete: '0'
    }
  });
};

exports.updateFoundationLesson = async (lessonId, payload) => {
  const id = Number(lessonId);
  const existing = await prisma.foundation_lessons.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) throw notFound('Không tìm thấy Lesson nền tảng');
  return prisma.foundation_lessons.update({
    where: { id },
    data: {
      ...(payload.unit_id !== undefined && { unit_id: Number(payload.unit_id) }),
      ...(payload.lesson_number !== undefined && { lesson_number: Number(payload.lesson_number) }),
      ...(payload.title !== undefined && { title: payload.title }),
      ...(payload.topic_summary !== undefined && { topic_summary: payload.topic_summary }),
      ...(payload.image_url !== undefined && { image_url: payload.image_url }),
      ...(payload.order_index !== undefined && { order_index: Number(payload.order_index) }),
      ...(payload.access_tier !== undefined && { access_tier: payload.access_tier })
    }
  });
};

exports.deleteFoundationLesson = async (lessonId) => {
  const id = Number(lessonId);
  const existing = await prisma.foundation_lessons.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) throw notFound('Không tìm thấy Lesson nền tảng');
  return prisma.foundation_lessons.update({ where: { id }, data: { is_delete: '1' } });
};

exports.updateFoundationTopic = async (collectionId, payload) => {
  const id = Number(collectionId);
  const existing = await prisma.collections.findFirst({
    where: { id, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy chủ đề nền tảng');
  }
  return prisma.collections.update({
    where: { id },
    data: {
      ...(payload.title !== undefined && { title: payload.title }),
      ...(payload.description !== undefined && { description: payload.description }),
      ...(payload.cefr_level !== undefined && { cefr_level: payload.cefr_level }),
      ...(payload.access_tier !== undefined && { access_tier: payload.access_tier }),
      ...(payload.grammar_notes !== undefined && { grammar_notes: payload.grammar_notes })
    }
  });
};

exports.listPracticeExercises = async (userId, query = {}, isStaff = false) => {
  const context = await subscriptionGuard.getUserAccessContext(userId);
  const where = {
    is_delete: '0',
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
        select: { id: true, title: true, content: true, level: true, audio_url: true }
      },
      collection: {
        select: { id: true, title: true, cefr_level: true }
      },
      vocabularies: {
        select: { id: true, word: true, pos: true, ipa: true, meaning: true }
      }
    },
    orderBy: [{ toeic_part: 'asc' }, { id: 'asc' }]
  });

  return {
    accessContext: context,
    items: isStaff ? items : items.map((q) => sanitizeQuestionForLearner(q, context.isPro))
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

  await subscriptionGuard.assertTierAccess(uid, question.access_tier);

  let isCorrect = false;
  let dictationDetails = null;
  let normalizedUserAnswer = '';

  if (question.question_type === 'DICTATION') {
    const userText = String(payload.answer || '');
    normalizedUserAnswer = userText.trim();
    const expectedText = question.transcript || question.correct_answer || '';
    dictationDetails = computeDictationDiff(expectedText, userText);
    isCorrect = dictationDetails.isPassed;
  } else if (question.question_type === 'COLLOCATION_MATCHING') {
    const pairs = Array.isArray(question.metadata?.pairs) ? question.metadata.pairs : [];
    const submittedPairs = Array.isArray(payload.answer) ? payload.answer : [];
    normalizedUserAnswer = JSON.stringify(submittedPairs);
    if (pairs.length > 0 && submittedPairs.length === pairs.length) {
      isCorrect = pairs.every((expectedPair) =>
        submittedPairs.some(
          (p) =>
            normalizeToken(p.left) === normalizeToken(expectedPair.left) &&
            normalizeToken(p.right) === normalizeToken(expectedPair.right)
        )
      );
    }
  } else if (question.question_type === 'GAP_FILL_AUDIO') {
    const expectedAnswers = Array.isArray(question.metadata?.answers)
      ? question.metadata.answers
      : String(question.correct_answer || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const submitted = Array.isArray(payload.answer)
      ? payload.answer.map((s) => normalizeToken(s))
      : String(payload.answer || '')
          .split(',')
          .map((s) => normalizeToken(s));
    normalizedUserAnswer = submitted.join(', ');
    isCorrect =
      expectedAnswers.length > 0 &&
      submitted.length === expectedAnswers.length &&
      expectedAnswers.every((exp, idx) => normalizeToken(exp) === submitted[idx]);
  } else if (question.question_type === 'SENTENCE_BUILDING') {
    const userSentence = Array.isArray(payload.answer)
      ? payload.answer.join(' ')
      : String(payload.answer || '');
    normalizedUserAnswer = userSentence.trim();
    isCorrect = normalizeSentence(userSentence) === normalizeSentence(question.correct_answer);
  } else {
    const userStr = String(payload.answer || '');
    normalizedUserAnswer = userStr.trim();
    isCorrect = normalizeSentence(userStr) === normalizeSentence(question.correct_answer);
  }

  const sm2Score = isCorrect
    ? (payload.responseTimeMs || 0) < 4000
      ? 5
      : (payload.responseTimeMs || 0) < 9000
        ? 4
        : 3
    : 1;

  const [masteredIntervalDays, maxIntervalDays] = await Promise.all([
    getMasteredIntervalDays(),
    getMaxIntervalDays()
  ]);

  await prisma.$transaction(async (tx) => {
    if (!isCorrect) {
      const errorPattern =
        question.question_type === 'DICTATION'
          ? `Nghe chép chính tả: sót từ (${(dictationDetails?.missedWords || []).slice(0, 3).join(', ')})`
          : question.grammar_point || `Sai dạng bài ${question.toeic_part || question.question_type}`;

      await errorAdaptive.logUserError(
        {
          userId: uid,
          skill: question.skill || 'READING',
          toeicPart: question.toeic_part,
          errorCategory: question.question_type === 'DICTATION' ? 'DICTATION' : 'GRAMMAR',
          errorPattern,
          sourceType: question.question_type === 'DICTATION' ? 'DICTATION' : 'QUIZ',
          questionId: question.id,
          vocabularyId: question.vocabulary_id,
          detail: {
            userAnswer: normalizedUserAnswer,
            correctAnswer: question.correct_answer,
            missedWords: dictationDetails?.missedWords || []
          }
        },
        tx
      );
    }

    if (question.vocabulary_id) {
      const existingProgress = await tx.user_vocabulary_progress.findFirst({
        where: { user_id: uid, vocabulary_id: question.vocabulary_id, is_delete: '0' }
      });

      const sm2 = calculateSM2(
        sm2Score,
        existingProgress?.repetitions ?? 0,
        existingProgress?.interval_days ?? 0,
        existingProgress?.ease_factor || INITIAL_EASE_FACTOR,
        masteredIntervalDays,
        maxIntervalDays
      );

      if (!existingProgress) {
        await tx.user_vocabulary_progress.create({
          data: {
            user_id: uid,
            vocabulary_id: question.vocabulary_id,
            ...sm2,
            is_delete: '0'
          }
        });
      } else {
        await tx.user_vocabulary_progress.update({
          where: { id: existingProgress.id },
          data: sm2
        });
      }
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
    passageContent: question.passage?.content || null,
    dictationDetails
  };
};

exports.listSpeakingPrompts = async (userId, query = {}, isStaff = false) => {
  const context = await subscriptionGuard.getUserAccessContext(userId);
  const where = { is_delete: '0' };
  if (query.part) where.toeic_part = query.part;
  if (query.level) where.level = query.level;
  if (query.collectionId) where.collection_id = Number(query.collectionId);

  const prompts = await prisma.speaking_prompts.findMany({
    where,
    include: {
      collection: { select: { id: true, title: true, cefr_level: true } },
      ...(userId
        ? {
            speaking_submissions: {
              where: { user_id: Number(userId), is_delete: '0' },
              select: { id: true, score: true, created_at: true },
              orderBy: { created_at: 'desc' }
            }
          }
        : {})
    },
    orderBy: [{ toeic_part: 'asc' }, { id: 'asc' }]
  });

  return {
    accessContext: context,
    items: prompts.map((p) => {
      const isLocked = !isStaff && String(p.access_tier || 'FREE').toUpperCase() === 'PRO' && !context.isPro;
      const submissions = Array.isArray(p.speaking_submissions) ? p.speaking_submissions : [];
      const bestScore = submissions.length > 0 ? Math.max(...submissions.map((s) => s.score || 0)) : null;

      return {
        id: p.id,
        collection_id: p.collection_id,
        toeic_part: p.toeic_part,
        title: p.title,
        level: p.level,
        access_tier: p.access_tier,
        isLocked,
        prep_seconds: p.prep_seconds,
        speak_seconds: p.speak_seconds,
        target_keywords: Array.isArray(p.target_keywords) ? p.target_keywords : [],
        prompt_text: isLocked ? 'Bài luyện nói nâng cao dành cho gói PRO' : p.prompt_text,
        context_text: isLocked ? null : p.context_text,
        image_url: isLocked ? null : p.image_url,
        audio_url: isLocked ? null : p.audio_url,
        sample_answer: isLocked ? null : p.sample_answer,
        is_reference: p.is_reference,
        collection: p.collection || null,
        submission_count: submissions.length,
        best_score: bestScore
      };
    })
  };
};

exports.getSpeakingPromptById = async (userId, promptId, isStaff = false) => {
  const id = Number(promptId);
  const prompt = await prisma.speaking_prompts.findFirst({
    where: { id, is_delete: '0' },
    include: {
      collection: { select: { id: true, title: true, cefr_level: true } }
    }
  });
  if (!prompt) {
    throw notFound('Không tìm thấy đề luyện nói');
  }
  if (!isStaff) {
    await subscriptionGuard.assertTierAccess(userId, prompt.access_tier);
  }
  return prompt;
};

exports.createSpeakingPrompt = async (payload) => {
  return prisma.speaking_prompts.create({
    data: {
      collection_id: payload.collection_id ? Number(payload.collection_id) : null,
      toeic_part: payload.toeic_part || 'SPEAKING_PART_1',
      title: payload.title,
      level: payload.level || 'B1',
      prompt_text: payload.prompt_text,
      context_text: payload.context_text || null,
      image_url: payload.image_url || null,
      audio_url: payload.audio_url || null,
      prep_seconds: payload.prep_seconds ?? 30,
      speak_seconds: payload.speak_seconds ?? 45,
      target_keywords: payload.target_keywords || [],
      sample_answer: payload.sample_answer || null,
      access_tier: payload.access_tier || 'PRO',
      is_reference: Boolean(payload.is_reference),
      is_delete: '0'
    }
  });
};

exports.updateSpeakingPrompt = async (promptId, payload) => {
  const id = Number(promptId);
  const existing = await prisma.speaking_prompts.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy đề luyện nói');
  }
  return prisma.speaking_prompts.update({
    where: { id },
    data: payload
  });
};

exports.deleteSpeakingPrompt = async (promptId) => {
  const id = Number(promptId);
  const existing = await prisma.speaking_prompts.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy đề luyện nói');
  }
  await prisma.speaking_prompts.update({ where: { id }, data: { is_delete: '1' } });
  return { id, deleted: true };
};

exports.submitSpeakingAttempt = async (userId, payload) => {
  const uid = Number(userId);
  let prompt = null;

  if (payload.promptId) {
    prompt = await prisma.speaking_prompts.findFirst({
      where: { id: Number(payload.promptId), is_delete: '0' }
    });
    if (!prompt) {
      throw notFound('Không tìm thấy đề luyện nói');
    }
    await subscriptionGuard.assertTierAccess(uid, prompt.access_tier);
  }

  const creditState = await subscriptionGuard.consumeAiCredit(uid);

  const keywordSource =
    payload.targetKeywords && payload.targetKeywords.length > 0
      ? payload.targetKeywords
      : Array.isArray(prompt?.target_keywords)
        ? prompt.target_keywords
        : [];
  const { targetKeywords, usedKeywords } = analyzeKeywordUsage(payload.transcript, keywordSource);

  const evaluation = await aiService.evaluateSpeaking({
    promptText: prompt?.prompt_text || 'Free TOEIC Speaking Response',
    contextText: prompt?.context_text || '',
    toeicPart: prompt?.toeic_part || 'SPEAKING_PART_1',
    level: prompt?.level || 'B1',
    transcript: payload.transcript,
    targetKeywords,
    usedKeywords
  });

  const submission = await prisma.$transaction(async (tx) => {
    const created = await tx.speaking_submissions.create({
      data: {
        user_id: uid,
        prompt_id: prompt ? prompt.id : null,
        transcript: payload.transcript,
        duration_seconds: Number(payload.durationSeconds || 30),
        target_keywords: targetKeywords,
        used_keywords: usedKeywords,
        score: evaluation.overallScore,
        fluency_score: evaluation.fluencyScore,
        pronunciation_score: evaluation.pronunciationScore,
        grammar_score: evaluation.grammarScore,
        vocabulary_score: evaluation.vocabularyScore,
        ai_feedback: {
          summary: evaluation.summary,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements
        },
        suggested_response: evaluation.suggestedResponse,
        is_delete: '0'
      },
      include: {
        prompt: { select: { id: true, title: true, toeic_part: true, level: true } }
      }
    });

    for (const pattern of evaluation.errorPatterns || []) {
      await errorAdaptive.logUserError(
        {
          userId: uid,
          skill: 'SPEAKING',
          toeicPart: prompt?.toeic_part || 'SPEAKING_PART_1',
          errorCategory: 'PRONUNCIATION',
          errorPattern: pattern,
          sourceType: 'SPEAKING',
          sourceId: created.id
        },
        tx
      );
    }

    await analyticsService.recordDailyActivity(
      uid,
      {
        wordsLearned: usedKeywords.length,
        studyTimeSeconds: Number(payload.durationSeconds || 30)
      },
      tx
    );

    return created;
  });

  return {
    submission,
    aiCreditsRemaining: creditState.aiCreditsRemaining
  };
};

exports.listSpeakingSubmissions = async (userId) => {
  const uid = Number(userId);
  return prisma.speaking_submissions.findMany({
    where: { user_id: uid, is_delete: '0' },
    include: {
      prompt: { select: { id: true, title: true, toeic_part: true, level: true } }
    },
    orderBy: { created_at: 'desc' },
    take: 25
  });
};

exports.listReferenceTemplates = async (query = {}) => {
  const where = {
    is_delete: '0',
    is_reference: true
  };
  if (query.skill) where.skill = query.skill;
  if (query.part) where.toeic_part = query.part;

  return prisma.questions.findMany({
    where,
    include: {
      collection: { select: { id: true, title: true } },
      _count: { select: { variants: true } }
    },
    orderBy: [{ skill: 'asc' }, { toeic_part: 'asc' }, { id: 'asc' }]
  });
};

exports.generateIsomorphicDrafts = async (templateId, payload = {}) => {
  const tid = Number(templateId);
  const template = await prisma.questions.findFirst({
    where: { id: tid, is_delete: '0' }
  });
  if (!template) {
    throw notFound('Không tìm thấy câu hỏi mẫu chuẩn (Reference Template)');
  }

  let vocabularies = [];
  if (Array.isArray(payload.vocabularyIds) && payload.vocabularyIds.length > 0) {
    vocabularies = await prisma.vocabularies.findMany({
      where: { id: { in: payload.vocabularyIds.map(Number) }, is_delete: '0' }
    });
  } else if (payload.collectionId || template.collection_id) {
    vocabularies = await prisma.vocabularies.findMany({
      where: {
        collection_id: Number(payload.collectionId || template.collection_id),
        is_delete: '0'
      },
      take: 8
    });
  }

  const count = Number(payload.count || 3);
  const generated = await aiService.generateIsomorphicQuestions({
    templateQuestion: template,
    vocabularies,
    count,
    skill: template.skill,
    toeicPart: template.toeic_part
  });

  if (generated.length === 0) {
    throw badRequest('AI không sinh được câu hỏi đồng dạng hợp lệ');
  }

  if (payload.autoSaveDraft === false) {
    return generated;
  }

  const created = await Promise.all(
    generated.map((item) =>
      prisma.questions.create({
        data: {
          collection_id: payload.collectionId ? Number(payload.collectionId) : template.collection_id,
          passage_id: template.passage_id,
          skill: template.skill || 'READING',
          toeic_part: template.toeic_part,
          cefr_level: template.cefr_level || 'B1',
          grammar_point: item.grammar_point || template.grammar_point,
          vocabulary_tags: item.vocabulary_tags,
          question_type: template.question_type,
          question_text: item.question_text,
          options: item.options,
          correct_answer: item.correct_answer,
          wrong_answers: item.wrong_answers,
          explanation: item.explanation,
          access_tier: template.access_tier || 'FREE',
          is_reference: false,
          template_id: template.id,
          is_ai_generated: true,
          is_approved: false,
          is_delete: '0'
        }
      })
    )
  );

  return created;
};

exports.generateAdaptiveDrill = async (userId, count = 4) => {
  const uid = Number(userId);
  const creditState = await subscriptionGuard.consumeAiCredit(uid);
  const overview = await errorAdaptive.getAdaptiveOverview(uid);

  const errorPatterns = overview.errorLogs.slice(0, 4).map((e) => ({
    skill: e.skill,
    toeicPart: e.toeic_part,
    errorPattern: e.error_pattern
  }));
  const weakVocabularies = overview.weakVocabularies
    .slice(0, 6)
    .map((w) => w.vocabulary)
    .filter(Boolean);

  const items = await aiService.generateAdaptivePractice({
    errorPatterns,
    weakVocabularies,
    count: Number(count || 4)
  });

  return {
    items,
    targetedErrors: errorPatterns,
    targetedVocabularies: weakVocabularies.map((v) => v.word),
    aiCreditsRemaining: creditState.aiCreditsRemaining
  };
};
