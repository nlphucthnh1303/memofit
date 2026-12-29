const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { INITIAL_EASE_FACTOR } = require('./sm2.service');

const ensureInitialVocabularyProgress = async (userId, vocabularyId) => {
  const existingProgress = await prisma.user_vocabulary_progress.findFirst({
    where: {
      user_id: Number(userId),
      vocabulary_id: Number(vocabularyId),
      is_delete: '0'
    }
  });

  if (!existingProgress) {
    await prisma.user_vocabulary_progress.create({
      data: {
        user_id: Number(userId),
        vocabulary_id: Number(vocabularyId),
        repetitions: 0,
        interval_days: 0,
        ease_factor: INITIAL_EASE_FACTOR,
        next_review_date: new Date(),
        status: 'learning'
      }
    });
  }
};

exports.saveVocabulary = async (userId, { vocabularyId, personalNote }) => {
  const uid = Number(userId);
  const vid = Number(vocabularyId);

  const vocab = await prisma.vocabularies.findFirst({
    where: { id: vid, is_delete: '0' }
  });
  if (!vocab) {
    throw notFound('Không tìm thấy từ vựng');
  }

  const updateData = {};
  if (personalNote !== undefined) {
    updateData.personal_note = personalNote;
  }

  const saved = await prisma.user_saved_vocabularies.upsert({
    where: { user_id_vocabulary_id: { user_id: uid, vocabulary_id: vid } },
    update: updateData,
    create: {
      user_id: uid,
      vocabulary_id: vid,
      personal_note: personalNote !== undefined ? personalNote : null
    },
    include: { vocabulary: true }
  });

  await ensureInitialVocabularyProgress(uid, vid);
  return saved;
};

exports.getSavedVocabularies = async (userId, query = {}) => {
  const uid = Number(userId);
  const { page, limit, skip, take } = parsePagination(query);
  const where = {
    user_id: uid,
    vocabulary: { is_delete: '0' }
  };

  const [items, total] = await prisma.$transaction([
    prisma.user_saved_vocabularies.findMany({
      where,
      skip,
      take,
      include: { vocabulary: true },
      orderBy: { created_at: 'desc' }
    }),
    prisma.user_saved_vocabularies.count({ where })
  ]);

  return { items, meta: buildMeta(page, limit, total) };
};

exports.removeSavedVocabulary = async (userId, vocabId) => {
  const uid = Number(userId);
  const vid = Number(vocabId);
  const existing = await prisma.user_saved_vocabularies.findUnique({
    where: { user_id_vocabulary_id: { user_id: uid, vocabulary_id: vid } }
  });

  if (!existing) {
    throw notFound('Không tìm thấy từ vựng trong sổ tay');
  }

  await prisma.user_saved_vocabularies.delete({
    where: { user_id_vocabulary_id: { user_id: uid, vocabulary_id: vid } }
  });
};

exports.updateSavedVocabularyNote = async (userId, vocabId, personalNote) => {
  const uid = Number(userId);
  const vid = Number(vocabId);
  const existing = await prisma.user_saved_vocabularies.findUnique({
    where: { user_id_vocabulary_id: { user_id: uid, vocabulary_id: vid } }
  });

  if (!existing) {
    throw notFound('Không tìm thấy từ vựng trong sổ tay');
  }

  return prisma.user_saved_vocabularies.update({
    where: { user_id_vocabulary_id: { user_id: uid, vocabulary_id: vid } },
    data: { personal_note: personalNote !== undefined ? personalNote : null },
    include: { vocabulary: true }
  });
};

exports.personalSaveVocabulary = async (userId, { word, meaning, pos, ipa, exampleSentence, personalNote }) => {
  const uid = Number(userId);
  const trimmedWord = word.trim();
  const normalizedPos = pos ? pos.trim() : null;

  let vocab = await prisma.vocabularies.findFirst({
    where: {
      word: { equals: trimmedWord, mode: 'insensitive' },
      is_delete: '0',
      collections: {
        is_delete: '0',
        OR: [{ is_public: true }, { user_id: uid }]
      }
    }
  });

  if (!vocab) {
    let personalCollection = await prisma.collections.findFirst({
      where: { user_id: uid, title: 'Từ vựng từ bài viết', is_delete: '0' }
    });

    if (!personalCollection) {
      personalCollection = await prisma.collections.create({
        data: {
          user_id: uid,
          title: 'Từ vựng từ bài viết',
          description: 'Kho từ vựng cá nhân lưu từ các bài luyện viết đoạn văn',
          is_system: false,
          is_public: false
        }
      });
    }

    vocab = await prisma.vocabularies.findFirst({
      where: {
        collection_id: personalCollection.id,
        word: { equals: trimmedWord, mode: 'insensitive' },
        pos: normalizedPos
      }
    });

    if (!vocab) {
      vocab = await prisma.vocabularies.create({
        data: {
          collection_id: personalCollection.id,
          word: trimmedWord,
          pos: normalizedPos,
          ipa: ipa ? ipa.trim() : null,
          meaning: meaning.trim(),
          example_sentence: exampleSentence ? exampleSentence.trim() : null
        }
      });
    } else if (vocab.is_delete === '1') {
      vocab = await prisma.vocabularies.update({
        where: { id: vocab.id },
        data: {
          is_delete: '0',
          meaning: meaning.trim(),
          ipa: ipa ? ipa.trim() : vocab.ipa,
          example_sentence: exampleSentence ? exampleSentence.trim() : vocab.example_sentence
        }
      });
    }
  }

  const saved = await prisma.user_saved_vocabularies.upsert({
    where: { user_id_vocabulary_id: { user_id: uid, vocabulary_id: vocab.id } },
    update: {
      ...(personalNote !== undefined && { personal_note: personalNote || null })
    },
    create: {
      user_id: uid,
      vocabulary_id: vocab.id,
      personal_note: personalNote || null
    },
    include: { vocabulary: true }
  });

  await ensureInitialVocabularyProgress(uid, vocab.id);
  return saved;
};
