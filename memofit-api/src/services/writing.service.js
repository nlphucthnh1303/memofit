const prisma = require('../lib/prisma');
const aiService = require('./ai.service');
const analyticsService = require('./analytics.service');
const subscriptionGuard = require('./subscriptionGuard.service');
const errorAdaptive = require('./errorAdaptive.service');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeKeywordList = (keywords) => {
  if (!Array.isArray(keywords)) return [];
  const unique = new Set();
  for (const item of keywords) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed) unique.add(trimmed);
    }
  }
  return Array.from(unique);
};

const analyzeTextMetrics = (content, targetKeywords = []) => {
  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;

  const cleanKeywords = normalizeKeywordList(targetKeywords);
  const usedKeywords = cleanKeywords.filter((kw) => {
    const escaped = escapeRegex(kw.toLowerCase());
    const pattern = kw.includes(' ')
      ? new RegExp(`\\b${escaped}\\b`, 'i')
      : new RegExp(`\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b`, 'i');
    return pattern.test(content);
  });

  return {
    wordCount,
    targetKeywords: cleanKeywords,
    usedKeywords
  };
};

exports.analyzeTextMetrics = analyzeTextMetrics;

exports.listPrompts = async (query = {}, userId = null, isStaff = false) => {
  const where = { is_delete: '0' };
  if (query.level) {
    where.level = query.level;
  }
  if (query.toeicPart) {
    where.toeic_part = query.toeicPart;
  }
  if (query.collectionId) {
    where.collection_id = Number(query.collectionId);
  }
  if (query.stageId) {
    where.stage_id = Number(query.stageId);
  }

  const context = userId ? await subscriptionGuard.getUserAccessContext(userId) : { isPro: false };

  const prompts = await prisma.writing_prompts.findMany({
    where,
    include: {
      collection: {
        select: {
          id: true,
          title: true,
          description: true
        }
      },
      stage: {
        select: {
          id: true,
          title: true
        }
      },
      ...(userId
        ? {
            writing_submissions: {
              where: {
                user_id: Number(userId),
                is_delete: '0'
              },
              select: {
                id: true,
                status: true,
                score: true,
                updated_at: true
              },
              orderBy: { updated_at: 'desc' }
            }
          }
        : {})
    },
    orderBy: [{ toeic_part: 'asc' }, { level: 'asc' }, { id: 'asc' }]
  });

  return prompts.map((prompt) => {
    const submissions = Array.isArray(prompt.writing_submissions) ? prompt.writing_submissions : [];
    const evaluated = submissions.filter((s) => s.status === 'EVALUATED' && typeof s.score === 'number');
    const bestScore = evaluated.length > 0 ? Math.max(...evaluated.map((s) => s.score)) : null;
    const isLocked = !isStaff && String(prompt.access_tier || 'FREE').toUpperCase() === 'PRO' && !context.isPro;

    return {
      id: prompt.id,
      stage_id: prompt.stage_id,
      collection_id: prompt.collection_id,
      title: prompt.title,
      level: prompt.level,
      toeic_part: prompt.toeic_part || 'WRITING_PART_3',
      image_url: isLocked ? null : prompt.image_url,
      access_tier: prompt.access_tier || 'FREE',
      is_reference: Boolean(prompt.is_reference),
      isLocked,
      prompt_text: isLocked ? 'Đề luyện viết nâng cao thuộc gói PRO' : prompt.prompt_text,
      target_keywords: isLocked ? [] : normalizeKeywordList(prompt.target_keywords),
      outline_hints: isLocked ? [] : Array.isArray(prompt.outline_hints) ? prompt.outline_hints : [],
      model_answer: isLocked ? null : prompt.model_answer,
      min_words: prompt.min_words,
      max_words: prompt.max_words,
      created_at: prompt.created_at,
      collection: prompt.collection || null,
      stage: prompt.stage || null,
      submission_count: submissions.length,
      best_score: bestScore
    };
  });
};

exports.getPromptById = async (promptId, userId = null, isStaff = false) => {
  const id = Number(promptId);
  const prompt = await prisma.writing_prompts.findFirst({
    where: { id, is_delete: '0' },
    include: {
      collection: {
        select: {
          id: true,
          title: true,
          description: true,
          vocabularies: {
            where: { is_delete: '0' },
            select: {
              id: true,
              word: true,
              pos: true,
              ipa: true,
              meaning: true,
              example_sentence: true,
              example_meaning: true
            },
            orderBy: { id: 'asc' }
          }
        }
      },
      stage: {
        select: {
          id: true,
          title: true
        }
      }
    }
  });

  if (!prompt) {
    throw notFound('Không tìm thấy đề bài luyện viết');
  }

  if (!isStaff && userId) {
    await subscriptionGuard.assertTierAccess(userId, prompt.access_tier);
  }

  return {
    id: prompt.id,
    stage_id: prompt.stage_id,
    collection_id: prompt.collection_id,
    title: prompt.title,
    level: prompt.level,
    toeic_part: prompt.toeic_part || 'WRITING_PART_3',
    image_url: prompt.image_url,
    access_tier: prompt.access_tier || 'FREE',
    is_reference: Boolean(prompt.is_reference),
    prompt_text: prompt.prompt_text,
    target_keywords: normalizeKeywordList(prompt.target_keywords),
    outline_hints: Array.isArray(prompt.outline_hints) ? prompt.outline_hints : [],
    model_answer: prompt.model_answer,
    min_words: prompt.min_words,
    max_words: prompt.max_words,
    created_at: prompt.created_at,
    collection: prompt.collection
      ? {
          id: prompt.collection.id,
          title: prompt.collection.title,
          description: prompt.collection.description
        }
      : null,
    stage: prompt.stage || null,
    vocabularies: prompt.collection?.vocabularies || []
  };
};

exports.createPrompt = async (payload) => {
  const part = payload.toeic_part || 'WRITING_PART_3';
  const defaultMinWords = part === 'WRITING_PART_3' ? 300 : part === 'WRITING_PART_2' ? 50 : 5;
  const defaultMaxWords = part === 'WRITING_PART_3' ? 600 : part === 'WRITING_PART_2' ? 200 : 50;
  const keywords = part === 'WRITING_PART_1' ? (payload.target_keywords || []).slice(0, 2) : [];

  return prisma.writing_prompts.create({
    data: {
      title: payload.title,
      level: payload.level || 'B1',
      toeic_part: part,
      image_url: payload.image_url || null,
      access_tier: payload.access_tier || 'FREE',
      is_reference: Boolean(payload.is_reference),
      prompt_text: payload.prompt_text,
      target_keywords: keywords,
      outline_hints: payload.outline_hints || [],
      model_answer: payload.model_answer || null,
      min_words: payload.min_words ?? defaultMinWords,
      max_words: payload.max_words ?? defaultMaxWords,
      collection_id: payload.collection_id ? Number(payload.collection_id) : null,
      stage_id: payload.stage_id ? Number(payload.stage_id) : null,
      is_delete: '0'
    }
  });
};

exports.updatePrompt = async (promptId, payload) => {
  const id = Number(promptId);
  const existing = await prisma.writing_prompts.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy đề bài luyện viết');
  }
  return prisma.writing_prompts.update({
    where: { id },
    data: payload
  });
};

exports.deletePrompt = async (promptId) => {
  const id = Number(promptId);
  const existing = await prisma.writing_prompts.findFirst({ where: { id, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy đề bài luyện viết');
  }
  await prisma.writing_prompts.update({ where: { id }, data: { is_delete: '1' } });
  return { id, deleted: true };
};

exports.listSubmissions = async (userId, query = {}) => {
  const uid = Number(userId);
  const { page, limit, skip, take } = parsePagination(query);
  const where = {
    user_id: uid,
    is_delete: '0'
  };

  if (query.status) {
    where.status = query.status;
  }

  const [items, total] = await prisma.$transaction([
    prisma.writing_submissions.findMany({
      where,
      skip,
      take,
      include: {
        prompt: {
          select: {
            id: true,
            title: true,
            level: true,
            prompt_text: true,
            min_words: true,
            max_words: true
          }
        }
      },
      orderBy: { updated_at: 'desc' }
    }),
    prisma.writing_submissions.count({ where })
  ]);

  return {
    items,
    meta: buildMeta(page, limit, total)
  };
};

exports.getSubmissionById = async (userId, submissionId) => {
  const uid = Number(userId);
  const id = Number(submissionId);

  const submission = await prisma.writing_submissions.findFirst({
    where: {
      id,
      user_id: uid,
      is_delete: '0'
    },
    include: {
      prompt: {
        select: {
          id: true,
          title: true,
          level: true,
          prompt_text: true,
          target_keywords: true,
          outline_hints: true,
          model_answer: true,
          min_words: true,
          max_words: true
        }
      }
    }
  });

  if (!submission) {
    throw notFound('Không tìm thấy bài viết');
  }

  return submission;
};

exports.createSubmission = async (userId, payload) => {
  const uid = Number(userId);
  let prompt = null;

  if (payload.promptId) {
    prompt = await prisma.writing_prompts.findFirst({
      where: { id: Number(payload.promptId), is_delete: '0' }
    });
    if (!prompt) {
      throw notFound('Không tìm thấy đề bài luyện viết');
    }
    await subscriptionGuard.assertTierAccess(uid, prompt.access_tier);
  }

  const activePart = prompt?.toeic_part || 'WRITING_PART_3';
  const resolvedKeywords = activePart === 'WRITING_PART_1'
    ? (payload.targetKeywords && payload.targetKeywords.length > 0
        ? payload.targetKeywords.slice(0, 2)
        : normalizeKeywordList(prompt?.target_keywords).slice(0, 2))
    : [];

  const metrics = analyzeTextMetrics(payload.content, resolvedKeywords);
  const resolvedTitle =
    (payload.title && payload.title.trim()) ||
    prompt?.title ||
    'Bài viết tự do';

  if (payload.mode === 'DRAFT') {
    return await prisma.writing_submissions.create({
      data: {
        user_id: uid,
        prompt_id: prompt ? prompt.id : null,
        title: resolvedTitle,
        content: payload.content,
        word_count: metrics.wordCount,
        target_keywords: metrics.targetKeywords,
        used_keywords: metrics.usedKeywords,
        status: 'DRAFT'
      },
      include: {
        prompt: {
          select: {
            id: true,
            title: true,
            level: true,
            toeic_part: true,
            prompt_text: true
          }
        }
      }
    });
  }

  await subscriptionGuard.assertAiQuota(uid);

  const evaluation = await aiService.evaluateParagraph({
    promptText: prompt?.prompt_text || resolvedTitle,
    level: prompt?.level || 'B1',
    toeicPart: prompt?.toeic_part || 'WRITING_PART_3',
    content: payload.content,
    targetKeywords: metrics.targetKeywords,
    usedKeywords: metrics.usedKeywords,
    minWords: prompt?.min_words || 60,
    maxWords: prompt?.max_words || 150
  });

  const creditState = await subscriptionGuard.consumeAiCredit(uid, 'WRITING_EVALUATE');

  const createdSubmission = await prisma.$transaction(async (tx) => {
    const created = await tx.writing_submissions.create({
      data: {
        user_id: uid,
        prompt_id: prompt ? prompt.id : null,
        title: resolvedTitle,
        content: payload.content,
        word_count: metrics.wordCount,
        target_keywords: metrics.targetKeywords,
        used_keywords: metrics.usedKeywords,
        score: evaluation.overallScore,
        grammar_score: evaluation.grammarScore,
        vocabulary_score: evaluation.vocabularyScore,
        coherence_score: evaluation.coherenceScore,
        ai_feedback: {
          summary: evaluation.summary,
          strengths: evaluation.strengths,
          corrections: evaluation.corrections,
          suggestedWords: evaluation.suggestedWords
        },
        model_rewrite: evaluation.modelRewrite,
        status: 'EVALUATED'
      },
      include: {
        prompt: {
          select: {
            id: true,
            title: true,
            level: true,
            toeic_part: true,
            prompt_text: true
          }
        }
      }
    });

    for (const corr of (evaluation.corrections || []).slice(0, 2)) {
      await errorAdaptive.logUserError(
        {
          userId: uid,
          skill: 'WRITING',
          toeicPart: prompt?.toeic_part || 'WRITING_PART_3',
          errorCategory: corr.type === 'vocabulary' ? 'VOCABULARY' : 'GRAMMAR',
          errorPattern: corr.reason || `Sửa câu viết: ${corr.original}`,
          sourceType: 'WRITING',
          sourceId: created.id,
          detail: corr
        },
        tx
      );
    }

    await analyticsService.recordDailyActivity(
      uid,
      {
        wordsLearned: metrics.usedKeywords.length,
        studyTimeSeconds: Number(payload.studyTimeSeconds || 0)
      },
      tx
    );

    return created;
  });

  return {
    ...createdSubmission,
    aiCreditsRemaining: creditState.aiCreditsRemaining
  };
};

exports.evaluateSubmission = async (userId, submissionId, payload = {}) => {
  const uid = Number(userId);
  const id = Number(submissionId);

  const existing = await prisma.writing_submissions.findFirst({
    where: {
      id,
      user_id: uid,
      is_delete: '0'
    },
    include: {
      prompt: true
    }
  });

  if (!existing) {
    throw notFound('Không tìm thấy bài viết');
  }

  const nextContent = payload.content !== undefined ? payload.content : existing.content;
  const nextTitle = payload.title !== undefined ? payload.title : existing.title;
  const resolvedKeywords =
    payload.targetKeywords && payload.targetKeywords.length > 0
      ? payload.targetKeywords
      : normalizeKeywordList(existing.target_keywords);

  const metrics = analyzeTextMetrics(nextContent, resolvedKeywords);

  await subscriptionGuard.assertAiQuota(uid);

  const evaluation = await aiService.evaluateParagraph({
    promptText: existing.prompt?.prompt_text || nextTitle || 'Bài viết tự do',
    level: existing.prompt?.level || 'B1',
    toeicPart: existing.prompt?.toeic_part || 'WRITING_PART_3',
    content: nextContent,
    targetKeywords: metrics.targetKeywords,
    usedKeywords: metrics.usedKeywords,
    minWords: existing.prompt?.min_words || 60,
    maxWords: existing.prompt?.max_words || 150
  });

  const creditState = await subscriptionGuard.consumeAiCredit(uid, 'WRITING_EVALUATE');

  const updated = await prisma.$transaction(async (tx) => {
    const updated = await tx.writing_submissions.update({
      where: { id: existing.id },
      data: {
        title: nextTitle,
        content: nextContent,
        word_count: metrics.wordCount,
        target_keywords: metrics.targetKeywords,
        used_keywords: metrics.usedKeywords,
        score: evaluation.overallScore,
        grammar_score: evaluation.grammarScore,
        vocabulary_score: evaluation.vocabularyScore,
        coherence_score: evaluation.coherenceScore,
        ai_feedback: {
          summary: evaluation.summary,
          strengths: evaluation.strengths,
          corrections: evaluation.corrections,
          suggestedWords: evaluation.suggestedWords
        },
        model_rewrite: evaluation.modelRewrite,
        status: 'EVALUATED'
      },
      include: {
        prompt: {
          select: {
            id: true,
            title: true,
            level: true,
            prompt_text: true
          }
        }
      }
    });

    await analyticsService.recordDailyActivity(
      uid,
      {
        wordsLearned: metrics.usedKeywords.length,
        studyTimeSeconds: Number(payload.studyTimeSeconds || 0)
      },
      tx
    );

    return updated;
  });

  return {
    ...updated,
    aiCreditsRemaining: creditState.aiCreditsRemaining
  };
};

exports.deleteSubmission = async (userId, submissionId) => {
  const uid = Number(userId);
  const id = Number(submissionId);

  const existing = await prisma.writing_submissions.findFirst({
    where: {
      id,
      user_id: uid,
      is_delete: '0'
    }
  });

  if (!existing) {
    throw notFound('Không tìm thấy bài viết');
  }

  await prisma.writing_submissions.update({
    where: { id: existing.id },
    data: { is_delete: '1' }
  });

  return { id: existing.id, deleted: true };
};
