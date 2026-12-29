const prisma = require('../../lib/prisma');
const subscriptionGuard = require('../subscriptionGuard.service');
const { notFound } = require('../../utils/apiResponse');
const { normalizeKeywordList } = require('../../utils/textMetrics');

exports.listPrompts = async (query = {}, userId = null, isStaff = false) => {
  const context = await subscriptionGuard.getUserAccessContext(userId);
  const where = { is_delete: '0' };
  if (query.level) where.level = query.level;
  if (query.toeicPart) where.toeic_part = query.toeicPart;
  if (query.collectionId) where.collection_id = Number(query.collectionId);
  if (query.stageId) where.stage_id = Number(query.stageId);

  const prompts = await prisma.writing_prompts.findMany({
    where,
    include: {
      collection: { select: { id: true, title: true } },
      stage: { select: { id: true, title: true } },
      ...(userId
        ? {
            writing_submissions: {
              where: { user_id: Number(userId), is_delete: '0' },
              select: { id: true, status: true, score: true, updated_at: true },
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
      stage: { select: { id: true, title: true } }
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
      ? { id: prompt.collection.id, title: prompt.collection.title, description: prompt.collection.description }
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
  return prisma.writing_prompts.update({ where: { id }, data: payload });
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
