const prisma = require('../../lib/prisma');
const aiService = require('../ai.service');
const analyticsService = require('../analytics.service');
const subscriptionGuard = require('../subscriptionGuard.service');
const errorAdaptive = require('../errorAdaptive.service');
const { notFound } = require('../../utils/apiResponse');
const { parsePagination, buildMeta } = require('../../utils/pagination');
const { normalizeKeywordList, analyzeTextMetrics } = require('../../utils/textMetrics');

const formatAiFeedback = (evaluation) => ({
  summary: evaluation.summary,
  strengths: evaluation.strengths,
  corrections: evaluation.corrections,
  suggestedWords: evaluation.suggestedWords
});

exports.listSubmissions = async (userId, query = {}) => {
  const uid = Number(userId);
  const { page, limit, skip, take } = parsePagination(query);
  const where = { user_id: uid, is_delete: '0' };
  if (query.status) where.status = query.status;

  const [items, total] = await prisma.$transaction([
    prisma.writing_submissions.findMany({
      where,
      skip,
      take,
      include: {
        prompt: {
          select: { id: true, title: true, level: true, prompt_text: true, min_words: true, max_words: true }
        }
      },
      orderBy: { updated_at: 'desc' }
    }),
    prisma.writing_submissions.count({ where })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};

exports.getSubmissionById = async (userId, submissionId) => {
  const submission = await prisma.writing_submissions.findFirst({
    where: { id: Number(submissionId), user_id: Number(userId), is_delete: '0' },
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
  const resolvedKeywords =
    activePart === 'WRITING_PART_1'
      ? payload.targetKeywords && payload.targetKeywords.length > 0
        ? payload.targetKeywords.slice(0, 2)
        : normalizeKeywordList(prompt?.target_keywords).slice(0, 2)
      : [];

  const metrics = analyzeTextMetrics(payload.content, resolvedKeywords);
  const resolvedTitle = (payload.title && payload.title.trim()) || prompt?.title || 'Bài viết tự do';

  if (payload.mode === 'DRAFT') {
    return prisma.writing_submissions.create({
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
        prompt: { select: { id: true, title: true, level: true, toeic_part: true, prompt_text: true } }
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
        ai_feedback: formatAiFeedback(evaluation),
        model_rewrite: evaluation.modelRewrite,
        status: 'EVALUATED'
      },
      include: {
        prompt: { select: { id: true, title: true, level: true, toeic_part: true, prompt_text: true } }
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
      { wordsLearned: metrics.usedKeywords.length, studyTimeSeconds: Number(payload.studyTimeSeconds || 0) },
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
  const existing = await prisma.writing_submissions.findFirst({
    where: { id: Number(submissionId), user_id: uid, is_delete: '0' },
    include: { prompt: true }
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
    const saved = await tx.writing_submissions.update({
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
        ai_feedback: formatAiFeedback(evaluation),
        model_rewrite: evaluation.modelRewrite,
        status: 'EVALUATED'
      },
      include: {
        prompt: { select: { id: true, title: true, level: true, prompt_text: true } }
      }
    });

    await analyticsService.recordDailyActivity(
      uid,
      { wordsLearned: metrics.usedKeywords.length, studyTimeSeconds: Number(payload.studyTimeSeconds || 0) },
      tx
    );

    return saved;
  });

  return {
    ...updated,
    aiCreditsRemaining: creditState.aiCreditsRemaining
  };
};

exports.deleteSubmission = async (userId, submissionId) => {
  const existing = await prisma.writing_submissions.findFirst({
    where: { id: Number(submissionId), user_id: Number(userId), is_delete: '0' }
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
