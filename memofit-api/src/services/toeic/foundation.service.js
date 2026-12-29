const prisma = require('../../lib/prisma');
const subscriptionGuard = require('../subscriptionGuard.service');
const { notFound } = require('../../utils/apiResponse');
const { sanitizeQuestionForLearner } = require('./shared');

const DEFAULT_CEFR_LEVELS = [
  { level: 'A1', title: 'Cơ bản (A1)', description: 'Từ vựng và ngữ pháp nền tảng sơ cấp' },
  { level: 'A2', title: 'Sơ trung cấp (A2)', description: 'Giao tiếp và cấu trúc câu TOEIC cơ bản' },
  { level: 'B1', title: 'Trung cấp (B1)', description: 'Từ vựng công sở và ngữ pháp trọng tâm TOEIC 450–600' },
  { level: 'B2', title: 'Trung cao cấp (B2)', description: 'Ngữ pháp nâng cao và diễn đạt chuyên nghiệp 650–780' },
  { level: 'C1', title: 'Cao cấp (C1)', description: 'Ngôn ngữ thương mại chuyên sâu 800–900' },
  { level: 'C2', title: 'Thành thạo (C2)', description: 'Từ vựng học thuật và sắc thái chuyên gia 900+' }
];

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

const loadCefrLevelsMeta = async () => {
  const row = await prisma.system_configurations.findUnique({
    where: { config_key: 'FOUNDATION_CEFR_LEVELS' }
  });
  if (!row || !row.config_value) {
    return DEFAULT_CEFR_LEVELS;
  }
  try {
    const parsed = JSON.parse(row.config_value);
    if (!Array.isArray(parsed)) return DEFAULT_CEFR_LEVELS;
    const byLevel = new Map(parsed.map((item) => [item.level, item]));
    return DEFAULT_CEFR_LEVELS.map((def) => ({
      level: def.level,
      title: byLevel.get(def.level)?.title || def.title,
      description: byLevel.get(def.level)?.description ?? def.description
    }));
  } catch {
    return DEFAULT_CEFR_LEVELS;
  }
};

const buildProgressInclude = (userId) =>
  userId
    ? {
        user_vocabulary_progress: {
          where: { user_id: Number(userId), is_delete: '0' },
          take: 1
        }
      }
    : false;

const formatLessonSummary = (lesson, unitLocked, isStaff, isPro) => {
  const lessonLocked =
    unitLocked || (!isStaff && String(lesson.access_tier || 'FREE').toUpperCase() === 'PRO' && !isPro);
  const totalVocabularies = lesson.vocabularies.length;
  const learnedCount = lesson.vocabularies.filter((v) => Boolean(v.user_vocabulary_progress?.[0])).length;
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
    learnedCount,
    masteredCount,
    vocabularies: lessonLocked
      ? lesson.vocabularies.slice(0, 2).map((v) => formatFoundationVocab(v, true))
      : lesson.vocabularies.map((v) => formatFoundationVocab(v, false))
  };
};

exports.getFoundationModules = async (userId, isStaff = false, cefrLevel = null) => {
  const context = await subscriptionGuard.getUserAccessContext(userId);
  const progressInclude = buildProgressInclude(userId);
  const unitWhere = { is_delete: '0' };
  if (cefrLevel) {
    unitWhere.cefr_level = String(cefrLevel).toUpperCase();
  }

  const [topics, rawUnits, cefrLevels] = await Promise.all([
    prisma.collections.findMany({
      where: { is_delete: '0', is_public: true, skill_category: 'FOUNDATION' },
      include: {
        vocabularies: { where: { is_delete: '0' }, orderBy: { id: 'asc' }, include: progressInclude },
        questions: { where: { is_delete: '0', is_approved: true, skill: 'FOUNDATION' }, orderBy: { id: 'asc' } }
      },
      orderBy: { id: 'asc' }
    }),
    prisma.foundation_units.findMany({
      where: unitWhere,
      include: {
        collection: {
          include: {
            questions: { where: { is_delete: '0', is_approved: true, skill: 'FOUNDATION' }, orderBy: { id: 'asc' } }
          }
        },
        lessons: {
          where: { is_delete: '0' },
          orderBy: [{ lesson_number: 'asc' }, { order_index: 'asc' }, { id: 'asc' }],
          include: { vocabularies: { where: { is_delete: '0' }, orderBy: { id: 'asc' }, include: progressInclude } }
        }
      },
      orderBy: [{ unit_number: 'asc' }, { order_index: 'asc' }, { id: 'asc' }]
    }),
    loadCefrLevelsMeta()
  ]);

  const units = rawUnits.map((unit) => {
    const unitLocked = !isStaff && String(unit.access_tier || 'FREE').toUpperCase() === 'PRO' && !context.isPro;
    const lessons = unit.lessons.map((lesson) => formatLessonSummary(lesson, unitLocked, isStaff, context.isPro));
    const totalVocabularies = lessons.reduce((sum, l) => sum + l.totalVocabularies, 0);
    const learnedCount = lessons.reduce((sum, l) => sum + l.learnedCount, 0);
    const masteredCount = lessons.reduce((sum, l) => sum + l.masteredCount, 0);
    const col = unit.collection;
    const directGrammar = Array.isArray(unit.grammar_notes) ? unit.grammar_notes : [];
    const collectionGrammar = col && Array.isArray(col.grammar_notes) ? col.grammar_notes : [];
    const resolvedGrammar = directGrammar.length > 0 ? directGrammar : collectionGrammar;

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
      learnedCount,
      masteredCount,
      grammar_notes: unitLocked ? [] : resolvedGrammar,
      exercises:
        unitLocked || !col ? [] : col.questions.map((q) => sanitizeQuestionForLearner(q, context.isPro || isStaff)),
      lessons
    };
  });

  return {
    accessContext: context,
    cefrLevels,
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
  const lesson = await prisma.foundation_lessons.findFirst({
    where: { id, is_delete: '0' },
    include: {
      unit: true,
      vocabularies: {
        where: { is_delete: '0' },
        orderBy: { id: 'asc' },
        include: buildProgressInclude(userId)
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

  const learnedCount = lesson.vocabularies.filter((v) => Boolean(v.user_vocabulary_progress?.[0])).length;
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
    learnedCount,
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
      ...(payload.grammar_notes !== undefined && { grammar_notes: payload.grammar_notes }),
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
      ...(payload.grammar_notes !== undefined && { grammar_notes: payload.grammar_notes }),
      ...(payload.order_index !== undefined && { order_index: Number(payload.order_index) })
    }
  });
};

exports.assignVocabulariesToUnit = async (unitId, { vocabulary_ids, lesson_id }) => {
  const id = Number(unitId);
  const unit = await prisma.foundation_units.findFirst({
    where: { id, is_delete: '0' },
    include: {
      lessons: {
        where: { is_delete: '0' },
        orderBy: [{ lesson_number: 'asc' }, { id: 'asc' }]
      }
    }
  });
  if (!unit) throw notFound('Không tìm thấy Unit nền tảng');

  let targetLesson = lesson_id
    ? unit.lessons.find((l) => l.id === Number(lesson_id))
    : unit.lessons[0];

  if (lesson_id && !targetLesson) {
    throw notFound('Không tìm thấy Lesson trong Unit này');
  }

  if (!targetLesson) {
    targetLesson = await prisma.foundation_lessons.create({
      data: {
        unit_id: unit.id,
        lesson_number: 1,
        title: `Từ vựng ${unit.title}`,
        access_tier: unit.access_tier || 'FREE',
        order_index: 1,
        is_delete: '0'
      }
    });
  }

  const ids = vocabulary_ids.map((v) => Number(v));
  const result = await prisma.vocabularies.updateMany({
    where: { id: { in: ids }, is_delete: '0' },
    data: { lesson_id: targetLesson.id }
  });

  return {
    unit_id: unit.id,
    lesson_id: targetLesson.id,
    assignedCount: result.count
  };
};

exports.updateCefrLevelMeta = async (level, payload) => {
  const levels = await loadCefrLevelsMeta();
  const next = levels.map((item) =>
    item.level === level
      ? {
          level,
          title: payload.title.trim(),
          description: payload.description !== undefined ? payload.description : item.description
        }
      : item
  );
  await prisma.system_configurations.upsert({
    where: { config_key: 'FOUNDATION_CEFR_LEVELS' },
    update: {
      config_value: JSON.stringify(next),
      data_type: 'JSON',
      is_public: true,
      description: 'Cấu hình mô tả 6 cấp độ CEFR phần Nền tảng'
    },
    create: {
      config_key: 'FOUNDATION_CEFR_LEVELS',
      config_value: JSON.stringify(next),
      data_type: 'JSON',
      is_public: true,
      description: 'Cấu hình mô tả 6 cấp độ CEFR phần Nền tảng'
    }
  });
  return next.find((item) => item.level === level);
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
