const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');
const subscriptionGuard = require('./subscriptionGuard.service');

const logUserError = async (
  {
    userId,
    skill = 'READING',
    toeicPart = null,
    errorCategory = 'GRAMMAR',
    errorPattern,
    sourceType = 'QUIZ',
    sourceId = null,
    questionId = null,
    vocabularyId = null,
    detail = null
  },
  client = prisma
) => {
  const uid = Number(userId);
  const normalizedPattern = String(errorPattern || '').trim().slice(0, 250);
  if (!uid || !normalizedPattern) {
    return null;
  }

  const existing = await client.user_error_logs.findFirst({
    where: {
      user_id: uid,
      skill,
      error_pattern: normalizedPattern,
      resolved: false
    }
  });

  if (existing) {
    return client.user_error_logs.update({
      where: { id: existing.id },
      data: {
        occurrence_count: { increment: 1 },
        last_occurred_at: new Date(),
        ...(toeicPart ? { toeic_part: toeicPart } : {}),
        ...(questionId ? { question_id: Number(questionId) } : {}),
        ...(vocabularyId ? { vocabulary_id: Number(vocabularyId) } : {}),
        ...(detail ? { detail } : {})
      }
    });
  }

  return client.user_error_logs.create({
    data: {
      user_id: uid,
      skill,
      toeic_part: toeicPart,
      error_category: errorCategory,
      error_pattern: normalizedPattern,
      source_type: sourceType,
      source_id: sourceId ? Number(sourceId) : null,
      question_id: questionId ? Number(questionId) : null,
      vocabulary_id: vocabularyId ? Number(vocabularyId) : null,
      detail,
      resolved: false,
      occurrence_count: 1,
      last_occurred_at: new Date()
    }
  });
};

const formatPartLabelText = (part) => {
  if (!part) return '';
  return String(part).replace(/(?:[A-Z]+_)?PART_(\d)/g, 'Part $1');
};

const getAdaptiveOverview = async (userId) => {
  const uid = Number(userId);
  const now = new Date();

  const [rawErrorLogs, weakProgress, dueSrsCount, foundationTopic, readingSample, listeningSample, writingSample] =
    await Promise.all([
      prisma.user_error_logs.findMany({
        where: { user_id: uid, resolved: false },
        include: {
          vocabulary: {
            select: { id: true, word: true, pos: true, ipa: true, meaning: true }
          },
          question: {
            select: { id: true, question_text: true, grammar_point: true, toeic_part: true, skill: true }
          }
        },
        orderBy: [{ occurrence_count: 'desc' }, { last_occurred_at: 'desc' }],
        take: 30
      }),
      prisma.user_vocabulary_progress.findMany({
        where: {
          user_id: uid,
          is_delete: '0',
          vocabularies: { is_delete: '0' },
          OR: [{ status: 'warning' }, { status: 'learning' }, { ease_factor: { lt: 2.5 } }]
        },
        include: {
          vocabularies: {
            select: { id: true, word: true, pos: true, ipa: true, meaning: true, example_sentence: true }
          }
        },
        orderBy: [{ ease_factor: 'asc' }, { next_review_date: 'asc' }],
        take: 10
      }),
      prisma.user_vocabulary_progress.count({
        where: {
          user_id: uid,
          is_delete: '0',
          vocabularies: { is_delete: '0' },
          OR: [{ next_review_date: { lte: now } }, { next_review_date: null }]
        }
      }),
      prisma.collections.findFirst({
        where: { skill_category: 'FOUNDATION', is_delete: '0', is_public: true },
        select: { id: true, title: true, cefr_level: true, access_tier: true },
        orderBy: { order_index: 'asc' }
      }),
      prisma.questions.findFirst({
        where: { skill: 'READING', is_approved: true, is_delete: '0' },
        select: { id: true, toeic_part: true, question_text: true, grammar_point: true, access_tier: true },
        orderBy: { id: 'asc' }
      }),
      prisma.questions.findFirst({
        where: { skill: 'LISTENING', is_approved: true, is_delete: '0' },
        select: { id: true, toeic_part: true, question_text: true, question_type: true, access_tier: true },
        orderBy: { id: 'asc' }
      }),
      prisma.writing_prompts.findFirst({
        where: { is_delete: '0' },
        select: { id: true, title: true, toeic_part: true, level: true, access_tier: true },
        orderBy: { id: 'asc' }
      })
    ]);

  const errorMap = new Map();
  const errorLogs = [];
  for (const log of rawErrorLogs) {
    const key = `${log.skill}:${log.toeic_part || ''}:${log.error_pattern}`;
    const existing = errorMap.get(key);
    if (existing) {
      existing.occurrence_count += log.occurrence_count || 1;
    } else {
      const cloned = { ...log };
      errorMap.set(key, cloned);
      errorLogs.push(cloned);
    }
  }

  const weakVocabularies = weakProgress
    .map((p) => ({
      progressId: p.id,
      status: p.status,
      easeFactor: p.ease_factor,
      vocabulary: p.vocabularies
    }))
    .filter((item) => Boolean(item.vocabulary));

  const dailyMix = [
    foundationTopic && {
      tab: 'foundation',
      label: 'Nền tảng TOEIC',
      title: foundationTopic.title,
      subtitle: `${dueSrsCount} từ cần ôn tập hôm nay`,
      targetId: foundationTopic.id,
      accessTier: foundationTopic.access_tier
    },
    readingSample && {
      tab: 'reading',
      label: `Reading ${formatPartLabelText(readingSample.toeic_part) || 'Part 5'}`,
      title: readingSample.grammar_point || 'Luyện đọc hiểu ngữ cảnh',
      subtitle: readingSample.question_text?.slice(0, 72) || '',
      targetId: readingSample.id,
      accessTier: readingSample.access_tier
    },
    listeningSample && {
      tab: 'listening',
      label: `Listening ${formatPartLabelText(listeningSample.toeic_part) || 'Part 1'}`,
      title: 'Luyện nghe TOEIC',
      subtitle: listeningSample.question_text?.slice(0, 72) || '',
      targetId: listeningSample.id,
      accessTier: listeningSample.access_tier
    },
    writingSample && {
      tab: 'writing',
      label: `Writing ${formatPartLabelText(writingSample.toeic_part) || 'Part 1'}`,
      title: writingSample.title || 'Luyện viết theo từ khóa',
      subtitle: `Trình độ ${writingSample.level || 'B1'}`,
      targetId: writingSample.id,
      accessTier: writingSample.access_tier
    }
  ].filter(Boolean);

  return {
    unresolvedErrorCount: errorLogs.length,
    dueSrsCount,
    errorLogs: errorLogs.slice(0, 12),
    weakVocabularies,
    dailyMix
  };
};

const getAdaptiveDrillQuestions = async (userId) => {
  const uid = Number(userId);
  const [accessCtx, errorLogs, weakProgress] = await Promise.all([
    subscriptionGuard.getUserAccessContext(uid),
    prisma.user_error_logs.findMany({
      where: { user_id: uid, resolved: false },
      orderBy: [{ occurrence_count: 'desc' }, { last_occurred_at: 'desc' }],
      take: 6
    }),
    prisma.user_vocabulary_progress.findMany({
      where: { user_id: uid, is_delete: '0', status: { in: ['warning', 'learning'] } },
      select: { vocabulary_id: true },
      take: 10
    })
  ]);

  const errorQuestionIds = errorLogs.map((e) => e.question_id).filter(Boolean);
  const weakVocabIds = weakProgress.map((w) => w.vocabulary_id).filter(Boolean);
  const errorSkills = Array.from(new Set(errorLogs.map((e) => e.skill).filter(Boolean)));

  const questions = await prisma.questions.findMany({
    where: {
      is_delete: '0',
      is_approved: true,
      ...(accessCtx.isPro ? {} : { access_tier: 'FREE' }),
      OR: [
        ...(errorQuestionIds.length > 0 ? [{ id: { in: errorQuestionIds } }] : []),
        ...(weakVocabIds.length > 0 ? [{ vocabulary_id: { in: weakVocabIds } }] : []),
        ...(errorSkills.length > 0 ? [{ skill: { in: errorSkills } }] : [])
      ]
    },
    include: {
      passage: { select: { id: true, title: true, content: true, level: true } },
      vocabularies: { select: { id: true, word: true, meaning: true, ipa: true, pos: true } }
    },
    take: 8,
    orderBy: { id: 'desc' }
  });

  return {
    targetedPatterns: errorLogs.map((e) => ({
      id: e.id,
      skill: e.skill,
      toeicPart: e.toeic_part,
      errorCategory: e.error_category,
      errorPattern: e.error_pattern,
      occurrenceCount: e.occurrence_count
    })),
    questions: questions.map(({ correct_answer, wrong_answers, explanation, transcript, metadata, ...safe }) => safe)
  };
};

const resolveErrorLog = async (userId, logId) => {
  const uid = Number(userId);
  const id = Number(logId);
  const existing = await prisma.user_error_logs.findFirst({
    where: { id, user_id: uid }
  });
  if (!existing) {
    throw notFound('Không tìm thấy bản ghi lỗi sai');
  }
  await prisma.user_error_logs.updateMany({
    where: {
      user_id: uid,
      skill: existing.skill,
      toeic_part: existing.toeic_part,
      error_pattern: existing.error_pattern,
      resolved: false
    },
    data: { resolved: true }
  });
  return prisma.user_error_logs.findUnique({ where: { id } });
};

module.exports = {
  logUserError,
  getAdaptiveOverview,
  getAdaptiveDrillQuestions,
  resolveErrorLog
};
