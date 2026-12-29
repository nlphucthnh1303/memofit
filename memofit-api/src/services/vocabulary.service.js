const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

exports.getVocabularies = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const where = {
    is_delete: '0',
    OR: [{ collection_id: null }, { collections: { is_delete: '0' } }]
  };

  if (query.collection_id) {
    where.collection_id = Number(query.collection_id);
    where.collections = { is_delete: '0' };
  }

  if (query.lesson_id) {
    where.lesson_id = Number(query.lesson_id);
  }

  if (query.search) {
    where.AND = [
      {
        OR: [
          { word: { contains: query.search, mode: 'insensitive' } },
          { meaning: { contains: query.search, mode: 'insensitive' } }
        ]
      }
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({ where, skip, take, orderBy: { id: 'asc' } }),
    prisma.vocabularies.count({ where })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};

exports.getVocabularyById = async (id) => {
  const vocabulary = await prisma.vocabularies.findFirst({
    where: {
      id: Number(id),
      is_delete: '0',
      OR: [{ collection_id: null }, { collections: { is_delete: '0' } }]
    }
  });

  if (!vocabulary) {
    throw notFound('Không tìm thấy từ vựng');
  }

  return vocabulary;
};

exports.createVocabulary = async (data) => {
  if (Array.isArray(data)) {
    for (const item of data) {
      if (item.collection_id) {
        const coll = await prisma.collections.findFirst({
          where: { id: Number(item.collection_id), is_delete: '0' }
        });
        if (!coll) {
          throw notFound('Không tìm thấy bộ sưu tập');
        }
      }
    }

    const result = await prisma.vocabularies.createMany({ data, skipDuplicates: true });
    return { isBatch: true, result };
  }

  let resolvedCollectionId = data.collection_id ? Number(data.collection_id) : null;
  const resolvedLessonId = data.lesson_id ? Number(data.lesson_id) : null;

  if (resolvedLessonId) {
    const lesson = await prisma.foundation_lessons.findFirst({
      where: { id: resolvedLessonId, is_delete: '0' },
      include: { unit: true }
    });
    if (!lesson) {
      throw notFound('Không tìm thấy Lesson nền tảng');
    }
    if (!resolvedCollectionId && lesson.unit?.collection_id) {
      resolvedCollectionId = lesson.unit.collection_id;
    }
  }

  if (resolvedCollectionId) {
    const coll = await prisma.collections.findFirst({
      where: { id: resolvedCollectionId, is_delete: '0' }
    });
    if (!coll) {
      throw notFound('Không tìm thấy bộ sưu tập');
    }
  }

  const vocabulary = await prisma.vocabularies.create({
    data: {
      collection_id: resolvedCollectionId,
      lesson_id: resolvedLessonId,
      word: data.word,
      pos: data.pos || null,
      ipa: data.ipa || null,
      meaning: data.meaning,
      image_url: data.image_url || null,
      audio_url: data.audio_url || null,
      example_sentence: data.example_sentence || null,
      example_meaning: data.example_meaning || null,
      collocations: data.collocations || null
    }
  });

  return { isBatch: false, vocabulary };
};

exports.updateVocabulary = async (id, body) => {
  const vid = Number(id);
  const existing = await prisma.vocabularies.findFirst({
    where: { id: vid, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy từ vựng');
  }

  if (body.collection_id !== undefined && body.collection_id !== null) {
    const coll = await prisma.collections.findFirst({
      where: { id: Number(body.collection_id), is_delete: '0' }
    });
    if (!coll) {
      throw notFound('Không tìm thấy bộ sưu tập');
    }
  }

  if (body.lesson_id !== undefined && body.lesson_id !== null) {
    const lesson = await prisma.foundation_lessons.findFirst({
      where: { id: Number(body.lesson_id), is_delete: '0' }
    });
    if (!lesson) {
      throw notFound('Không tìm thấy Lesson nền tảng');
    }
  }

  return prisma.vocabularies.update({
    where: { id: vid },
    data: {
      collection_id: body.collection_id !== undefined ? (body.collection_id ? Number(body.collection_id) : null) : undefined,
      lesson_id: body.lesson_id !== undefined ? (body.lesson_id ? Number(body.lesson_id) : null) : undefined,
      word: body.word !== undefined ? body.word : undefined,
      pos: body.pos !== undefined ? body.pos : undefined,
      ipa: body.ipa !== undefined ? body.ipa : undefined,
      meaning: body.meaning !== undefined ? body.meaning : undefined,
      image_url: body.image_url !== undefined ? body.image_url : undefined,
      audio_url: body.audio_url !== undefined ? body.audio_url : undefined,
      example_sentence: body.example_sentence !== undefined ? body.example_sentence : undefined,
      example_meaning: body.example_meaning !== undefined ? body.example_meaning : undefined,
      collocations: body.collocations !== undefined ? body.collocations : undefined
    }
  });
};

exports.deleteVocabulary = async (id) => {
  const vid = Number(id);
  const existing = await prisma.vocabularies.findFirst({
    where: { id: vid, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy từ vựng');
  }

  return prisma.vocabularies.update({
    where: { id: vid },
    data: { is_delete: '1' }
  });
};

exports.getVocabulariesByCollectionId = async (collectionId, query = {}) => {
  const cid = Number(collectionId);
  const coll = await prisma.collections.findFirst({
    where: { id: cid, is_delete: '0' }
  });
  if (!coll) {
    throw notFound('Không tìm thấy bộ sưu tập');
  }

  const { page, limit, skip, take } = parsePagination(query);
  const where = { collection_id: cid, is_delete: '0' };

  const [items, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({ where, skip, take, orderBy: { id: 'asc' } }),
    prisma.vocabularies.count({ where })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};

exports.getVocabulariesDetailByCollectionId = async (collectionId, userId, query = {}) => {
  const cid = Number(collectionId);
  const coll = await prisma.collections.findFirst({
    where: { id: cid, is_delete: '0' }
  });
  if (!coll) {
    throw notFound('Không tìm thấy bộ sưu tập');
  }

  const { page, limit, skip, take } = parsePagination(query);
  const where = { collection_id: cid, is_delete: '0' };

  const [items, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({
      where,
      skip,
      take,
      include: {
        user_vocabulary_progress: {
          where: { user_id: Number(userId), is_delete: '0' }
        }
      },
      orderBy: { id: 'asc' }
    }),
    prisma.vocabularies.count({ where })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};
