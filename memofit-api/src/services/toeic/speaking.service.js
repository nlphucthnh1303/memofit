const prisma = require('../../lib/prisma');
const aiService = require('../ai.service');
const analyticsService = require('../analytics.service');
const subscriptionGuard = require('../subscriptionGuard.service');
const errorAdaptive = require('../errorAdaptive.service');
const { notFound } = require('../../utils/apiResponse');
const { analyzeKeywordUsage } = require('../../utils/textMetrics');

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

  await subscriptionGuard.assertAiQuota(uid);

  const keywordSource =
    payload.targetKeywords && payload.targetKeywords.length > 0
      ? payload.targetKeywords
      : Array.isArray(prompt?.target_keywords)
        ? prompt.target_keywords
        : [];
  const { targetKeywords, usedKeywords } = analyzeKeywordUsage(payload.transcript, keywordSource);

  const pronunciationMetrics = await aiService.assessPronunciation({
    transcript: payload.transcript,
    referenceText: prompt?.prompt_text || '',
    toeicPart: prompt?.toeic_part || 'SPEAKING_PART_1',
    audioBase64: payload.audioBase64 || null
  });

  const evaluation = await aiService.evaluateSpeaking({
    promptText: prompt?.prompt_text || 'Free TOEIC Speaking Response',
    contextText: prompt?.context_text || '',
    toeicPart: prompt?.toeic_part || 'SPEAKING_PART_1',
    level: prompt?.level || 'B1',
    transcript: payload.transcript,
    targetKeywords,
    usedKeywords,
    pronunciationMetrics
  });

  const creditState = await subscriptionGuard.consumeAiCredit(uid, 'SPEAKING_EVALUATE');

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
          improvements: evaluation.improvements,
          pronunciationAssessment: pronunciationMetrics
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
