const prisma = require("../lib/prisma");
const ExcelJS = require("exceljs");
const { sendSuccess, notFound, badRequest } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");

exports.getVocabularies = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const where = {
    is_delete: "0",
    OR: [
      { collection_id: null },
      { collections: { is_delete: "0" } }
    ]
  };

  if (req.query.collection_id) {
    where.collection_id = Number(req.query.collection_id);
    where.collections = { is_delete: "0" };
  }

  if (req.query.lesson_id) {
    where.lesson_id = Number(req.query.lesson_id);
  }

  if (req.query.search) {
    where.AND = [
      {
        OR: [
          { word: { contains: req.query.search, mode: "insensitive" } },
          { meaning: { contains: req.query.search, mode: "insensitive" } }
        ]
      }
    ];
  }

  const [vocabularies, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({
      where,
      skip,
      take,
      orderBy: { id: "asc" }
    }),
    prisma.vocabularies.count({ where })
  ]);

  return sendSuccess(res, vocabularies, {
    meta: buildMeta(page, limit, total),
    message: "Lấy danh sách từ vựng thành công"
  });
};

exports.getVocabulariesSearch = async (req, res) => {
  const { keyword, limit } = req.params;
  const take = Number(limit);
  const where = {
    is_delete: "0",
    collections: {
      is_delete: "0"
    },
    OR: [
      { word: { contains: keyword, mode: "insensitive" } },
      { meaning: { contains: keyword, mode: "insensitive" } }
    ]
  };

  const [vocabularies, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({
      where,
      take,
      include: {
        collections: {
          where: {
            is_delete: "0"
          }
        }
      }
    }),
    prisma.vocabularies.count({ where })
  ]);

  return sendSuccess(res, vocabularies, {
    meta: buildMeta(1, take, total),
    message: "Lấy danh sách từ vựng thành công"
  });
};

exports.getVocabulary = async (req, res) => {
  const id = Number(req.params.id);
  const vocabulary = await prisma.vocabularies.findFirst({
    where: {
      id,
      is_delete: "0",
      OR: [
        { collection_id: null },
        { collections: { is_delete: "0" } }
      ]
    }
  });

  if (!vocabulary) {
    throw notFound("Không tìm thấy từ vựng");
  }

  return sendSuccess(res, vocabulary, {
    message: "Lấy thông tin từ vựng thành công"
  });
};

exports.createVocabulary = async (req, res) => {
  const data = req.body;

  if (Array.isArray(data)) {
    for (const item of data) {
      if (item.collection_id) {
        const coll = await prisma.collections.findFirst({
          where: { id: Number(item.collection_id), is_delete: "0" }
        });
        if (!coll) {
          throw notFound("Không tìm thấy bộ sưu tập");
        }
      }
    }

    const vocabularies = await prisma.vocabularies.createMany({
      data,
      skipDuplicates: true
    });

    return sendSuccess(res, vocabularies, {
      status: 201,
      message: `Đã tạo thành công ${vocabularies.count} từ vựng.`
    });
  }

  const {
    collection_id,
    lesson_id,
    word,
    pos,
    ipa,
    meaning,
    image_url,
    audio_url,
    example_sentence,
    example_meaning,
    collocations
  } = data;

  let resolvedCollectionId = collection_id ? Number(collection_id) : null;
  let resolvedLessonId = lesson_id ? Number(lesson_id) : null;

  if (resolvedLessonId) {
    const lesson = await prisma.foundation_lessons.findFirst({
      where: { id: resolvedLessonId, is_delete: "0" },
      include: { unit: true }
    });
    if (!lesson) {
      throw notFound("Không tìm thấy Lesson nền tảng");
    }
    if (!resolvedCollectionId && lesson.unit?.collection_id) {
      resolvedCollectionId = lesson.unit.collection_id;
    }
  }

  if (resolvedCollectionId) {
    const coll = await prisma.collections.findFirst({
      where: { id: resolvedCollectionId, is_delete: "0" }
    });
    if (!coll) {
      throw notFound("Không tìm thấy bộ sưu tập");
    }
  }

  const vocabulary = await prisma.vocabularies.create({
    data: {
      collection_id: resolvedCollectionId,
      lesson_id: resolvedLessonId,
      word,
      pos: pos || null,
      ipa: ipa || null,
      meaning,
      image_url: image_url || null,
      audio_url: audio_url || null,
      example_sentence: example_sentence || null,
      example_meaning: example_meaning || null,
      collocations: collocations || null
    }
  });

  return sendSuccess(res, vocabulary, {
    status: 201,
    message: "Tạo từ vựng thành công"
  });
};

exports.updateVocabulary = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.vocabularies.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy từ vựng");
  }

  const {
    collection_id,
    lesson_id,
    word,
    pos,
    ipa,
    meaning,
    image_url,
    audio_url,
    example_sentence,
    example_meaning,
    collocations
  } = req.body;

  if (collection_id !== undefined && collection_id !== null) {
    const coll = await prisma.collections.findFirst({
      where: { id: Number(collection_id), is_delete: "0" }
    });
    if (!coll) {
      throw notFound("Không tìm thấy bộ sưu tập");
    }
  }

  if (lesson_id !== undefined && lesson_id !== null) {
    const lesson = await prisma.foundation_lessons.findFirst({
      where: { id: Number(lesson_id), is_delete: "0" }
    });
    if (!lesson) {
      throw notFound("Không tìm thấy Lesson nền tảng");
    }
  }

  const vocabulary = await prisma.vocabularies.update({
    where: { id },
    data: {
      collection_id: collection_id !== undefined ? (collection_id ? Number(collection_id) : null) : undefined,
      lesson_id: lesson_id !== undefined ? (lesson_id ? Number(lesson_id) : null) : undefined,
      word: word !== undefined ? word : undefined,
      pos: pos !== undefined ? pos : undefined,
      ipa: ipa !== undefined ? ipa : undefined,
      meaning: meaning !== undefined ? meaning : undefined,
      image_url: image_url !== undefined ? image_url : undefined,
      audio_url: audio_url !== undefined ? audio_url : undefined,
      example_sentence: example_sentence !== undefined ? example_sentence : undefined,
      example_meaning: example_meaning !== undefined ? example_meaning : undefined,
      collocations: collocations !== undefined ? collocations : undefined
    }
  });

  return sendSuccess(res, vocabulary, {
    message: "Cập nhật từ vựng thành công"
  });
};

exports.deleteVocabulary = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.vocabularies.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy từ vựng");
  }

  const vocabulary = await prisma.vocabularies.update({
    where: { id },
    data: { is_delete: "1" }
  });

  return sendSuccess(res, vocabulary, {
    message: "Xóa từ vựng thành công"
  });
};

exports.getVocabulariesByCollectionId = async (req, res) => {
  const id = Number(req.params.id);
  const coll = await prisma.collections.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!coll) {
    throw notFound("Không tìm thấy bộ sưu tập");
  }

  const { page, limit, skip, take } = parsePagination(req.query);
  const where = { collection_id: id, is_delete: "0" };

  const [vocabularies, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({
      where,
      skip,
      take,
      orderBy: { id: "asc" }
    }),
    prisma.vocabularies.count({ where })
  ]);

  return sendSuccess(res, vocabularies, {
    meta: buildMeta(page, limit, total),
    message: "Lấy thông tin từ vựng thành công"
  });
};

exports.getVocabulariesDetailByCollectionId = async (req, res) => {
  const collectionId = Number(req.params.collection_id);
  const coll = await prisma.collections.findFirst({
    where: { id: collectionId, is_delete: "0" }
  });

  if (!coll) {
    throw notFound("Không tìm thấy bộ sưu tập");
  }

  const userId = req.user.id || req.user.userId;
  const { page, limit, skip, take } = parsePagination(req.query);
  const where = { collection_id: collectionId, is_delete: "0" };

  const [vocabularies, total] = await prisma.$transaction([
    prisma.vocabularies.findMany({
      where,
      skip,
      take,
      include: {
        user_vocabulary_progress: {
          where: {
            user_id: Number(userId),
            is_delete: "0"
          }
        }
      },
      orderBy: { id: "asc" }
    }),
    prisma.vocabularies.count({ where })
  ]);

  return sendSuccess(res, vocabularies, {
    meta: buildMeta(page, limit, total),
    message: "Lấy danh sách từ vựng chi tiết thành công"
  });
};

exports.getVocabularyDetail = async (req, res) => {
  const vocabularyId = Number(req.params.vocabulary_id);
  const userId = req.user.id || req.user.userId;

  const vocabulary = await prisma.vocabularies.findFirst({
    where: {
      id: vocabularyId,
      is_delete: "0",
      OR: [
        { collection_id: null },
        { collections: { is_delete: "0" } }
      ]
    },
    include: {
      user_vocabulary_progress: {
        where: {
          user_id: Number(userId),
          is_delete: "0"
        }
      }
    }
  });

  if (!vocabulary) {
    throw notFound("Không tìm thấy từ vựng");
  }

  return sendSuccess(res, vocabulary, {
    message: "Lấy thông tin từ vựng chi tiết thành công"
  });
};

exports.downloadImportTemplate = async (req, res) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Vocabularies");
  sheet.columns = [
    { header: "Từ vựng", key: "word", width: 20 },
    { header: "Loại từ", key: "pos", width: 30 },
    { header: "IPA", key: "ipa", width: 20 },
    { header: "Nghĩa", key: "meaning", width: 30 },
    { header: "Câu ví dụ", key: "example_sentence", width: 20 },
    { header: "Nghĩa câu ví dụ", key: "example_meaning", width: 30 },
    { header: "Audio URL", key: "audio_url", width: 35 },
    { header: "Collocations (cách nhau dấu phẩy)", key: "collocations", width: 35 }
  ];

  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFC6EFCE" }
    };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" }
    };
    cell.font = { bold: true };
  });

  const posColumn = sheet.getColumn(2);
  posColumn.dataValidation = {
    type: "list",
    allowBlank: true,
    formulae: [
      '"noun,pronoun,verb,adjective,adverb,preposition,conjunction,interjection"'
    ]
  };

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="vocabulary_template.xlsx"'
  );

  await workbook.xlsx.write(res);
  res.end();
};

exports.previewImportTemplate = async (req, res) => {
  if (!req.file) {
    throw badRequest("Chưa upload file");
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(req.file.buffer);
  const worksheet = workbook.getWorksheet(1);

  const previewData = [];
  const validPos = [
    "noun",
    "pronoun",
    "verb",
    "adjective",
    "adverb",
    "preposition",
    "conjunction",
    "interjection"
  ];

  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;

    const word = row.getCell(1).value;
    const pos = row.getCell(2).value;
    const ipa = row.getCell(3).value;
    const meaning = row.getCell(4).value;
    const example_sentence = row.getCell(5).value;
    const example_meaning = row.getCell(6).value;
    const rawAudio = row.getCell(7).value;
    const rawCollocations = row.getCell(8).value;
    const audio_url = rawAudio ? String(rawAudio).trim() : null;
    const collocations = rawCollocations
      ? String(rawCollocations).split(",").map((s) => s.trim()).filter(Boolean)
      : null;

    const errors = [];
    if (!word) errors.push("Từ vựng không được để trống");
    if (!ipa) errors.push("IPA không được để trống");
    if (pos && !validPos.includes(pos.toString())) {
      errors.push(`Loại từ '${pos}' không hợp lệ`);
    }
    if (!meaning) errors.push("Nghĩa không được để trống");

    previewData.push({
      row: rowNumber,
      data: { word, pos, ipa, meaning, example_sentence, example_meaning, audio_url, collocations },
      isValid: errors.length === 0,
      errors
    });
  });

  return sendSuccess(res, previewData, {
    message: "Kiểm tra dữ liệu import thành công"
  });
};

exports.confirmImportTemplate = async (req, res) => {
  const { collection_id, user_id, vocabularies } = req.body;

  const coll = await prisma.collections.findFirst({
    where: { id: Number(collection_id), is_delete: "0" }
  });
  if (!coll) {
    throw notFound("Không tìm thấy bộ sưu tập");
  }

  const vocabData = vocabularies.map((item) => {
    const parsedCollocations = Array.isArray(item.collocations)
      ? item.collocations.map((c) => String(c).trim()).filter(Boolean)
      : typeof item.collocations === "string" && item.collocations.trim()
        ? item.collocations.split(",").map((c) => c.trim()).filter(Boolean)
        : null;
    return {
      collection_id: Number(collection_id),
      word: item.word ? String(item.word) : "",
      pos: item.pos ? String(item.pos) : null,
      ipa: item.ipa ? String(item.ipa) : null,
      meaning: item.meaning ? String(item.meaning) : "",
      example_sentence: item.example_sentence ? String(item.example_sentence) : null,
      example_meaning: item.example_meaning ? String(item.example_meaning) : null,
      audio_url: item.audio_url ? String(item.audio_url).trim() : null,
      collocations: parsedCollocations && parsedCollocations.length > 0 ? parsedCollocations : null
    };
  });

  const result = await prisma.$transaction(async (tx) => {
    return tx.vocabularies.createMany({
      data: vocabData,
      skipDuplicates: true
    });
  });

  const words = vocabData.map((v) => v.word);
  const allVocabs = await prisma.vocabularies.findMany({
    where: {
      collection_id: Number(collection_id),
      word: { in: words },
      is_delete: "0"
    },
    select: { id: true, word: true, pos: true }
  });

  const vocabMap = new Map();
  allVocabs.forEach((v) => vocabMap.set(`${v.word}|${v.pos}`, v.id));

  const vocabIds = Array.from(vocabMap.values());
  const existingProgressList = await prisma.user_vocabulary_progress.findMany({
    where: {
      user_id: Number(user_id),
      vocabulary_id: { in: vocabIds },
      is_delete: "0"
    },
    select: { vocabulary_id: true }
  });

  const existingProgressSet = new Set(existingProgressList.map((p) => p.vocabulary_id));
  const progressData = [];

  for (const item of vocabData) {
    const vocabId = vocabMap.get(`${item.word}|${item.pos}`);
    if (vocabId && !existingProgressSet.has(vocabId)) {
      existingProgressSet.add(vocabId);
      progressData.push({
        user_id: Number(user_id),
        vocabulary_id: vocabId,
        status: "learning"
      });
    }
  }

  if (progressData.length > 0) {
    await prisma.user_vocabulary_progress.createMany({ data: progressData });
  }

  return sendSuccess(res, result, {
    message: "Nhập dữ liệu thành công"
  });
};

exports.saveVocabulary = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  const { vocabularyId, personalNote } = req.body;

  const vocab = await prisma.vocabularies.findFirst({
    where: { id: Number(vocabularyId), is_delete: "0" }
  });

  if (!vocab) {
    throw notFound("Không tìm thấy từ vựng");
  }

  const updateData = {};
  if (personalNote !== undefined) {
    updateData.personal_note = personalNote;
  }

  const saved = await prisma.user_saved_vocabularies.upsert({
    where: {
      user_id_vocabulary_id: {
        user_id: Number(userId),
        vocabulary_id: Number(vocabularyId)
      }
    },
    update: updateData,
    create: {
      user_id: Number(userId),
      vocabulary_id: Number(vocabularyId),
      personal_note: personalNote !== undefined ? personalNote : null
    },
    include: {
      vocabulary: true
    }
  });

  const existingProgress = await prisma.user_vocabulary_progress.findFirst({
    where: {
      user_id: Number(userId),
      vocabulary_id: Number(vocabularyId),
      is_delete: "0"
    }
  });

  if (!existingProgress) {
    await prisma.user_vocabulary_progress.create({
      data: {
        user_id: Number(userId),
        vocabulary_id: Number(vocabularyId),
        repetitions: 0,
        interval_days: 0,
        ease_factor: 2.5,
        next_review_date: new Date(),
        status: "learning"
      }
    });
  }

  return sendSuccess(res, saved, {
    message: "Lưu từ vựng thành công"
  });
};

exports.getSavedVocabularies = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  const { page, limit, skip, take } = parsePagination(req.query);

  const where = {
    user_id: Number(userId),
    vocabulary: {
      is_delete: "0"
    }
  };

  const [savedList, total] = await prisma.$transaction([
    prisma.user_saved_vocabularies.findMany({
      where,
      skip,
      take,
      include: {
        vocabulary: true
      },
      orderBy: {
        created_at: "desc"
      }
    }),
    prisma.user_saved_vocabularies.count({ where })
  ]);

  return sendSuccess(res, savedList, {
    meta: buildMeta(page, limit, total)
  });
};

exports.removeSavedVocabulary = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  const vocabId = Number(req.params.vocabId);

  const existing = await prisma.user_saved_vocabularies.findUnique({
    where: {
      user_id_vocabulary_id: {
        user_id: Number(userId),
        vocabulary_id: vocabId
      }
    }
  });

  if (!existing) {
    throw notFound("Không tìm thấy từ vựng trong sổ tay");
  }

  await prisma.user_saved_vocabularies.delete({
    where: {
      user_id_vocabulary_id: {
        user_id: Number(userId),
        vocabulary_id: vocabId
      }
    }
  });

  return sendSuccess(res, null, {
    message: "Đã xóa từ vựng khỏi sổ tay"
  });
};

exports.updateSavedVocabularyNote = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  const vocabId = Number(req.params.vocabId);
  const { personalNote } = req.body;

  const existing = await prisma.user_saved_vocabularies.findUnique({
    where: {
      user_id_vocabulary_id: {
        user_id: Number(userId),
        vocabulary_id: vocabId
      }
    }
  });

  if (!existing) {
    throw notFound("Không tìm thấy từ vựng trong sổ tay");
  }

  const updated = await prisma.user_saved_vocabularies.update({
    where: {
      user_id_vocabulary_id: {
        user_id: Number(userId),
        vocabulary_id: vocabId
      }
    },
    data: {
      personal_note: personalNote !== undefined ? personalNote : null
    },
    include: {
      vocabulary: true
    }
  });

  return sendSuccess(res, updated);
};

exports.personalSaveVocabulary = async (req, res) => {
  const userId = Number(req.user.id || req.user.userId);
  const { word, meaning, pos, ipa, exampleSentence, personalNote } = req.body;
  const trimmedWord = word.trim();
  const normalizedPos = pos ? pos.trim() : null;

  let vocab = await prisma.vocabularies.findFirst({
    where: {
      word: { equals: trimmedWord, mode: "insensitive" },
      is_delete: "0",
      collections: {
        is_delete: "0",
        OR: [{ is_public: true }, { user_id: userId }]
      }
    }
  });

  if (!vocab) {
    let personalCollection = await prisma.collections.findFirst({
      where: {
        user_id: userId,
        title: "Từ vựng từ bài viết",
        is_delete: "0"
      }
    });

    if (!personalCollection) {
      personalCollection = await prisma.collections.create({
        data: {
          user_id: userId,
          title: "Từ vựng từ bài viết",
          description: "Kho từ vựng cá nhân lưu từ các bài luyện viết đoạn văn",
          is_system: false,
          is_public: false
        }
      });
    }

    vocab = await prisma.vocabularies.findFirst({
      where: {
        collection_id: personalCollection.id,
        word: { equals: trimmedWord, mode: "insensitive" },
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
    } else if (vocab.is_delete === "1") {
      vocab = await prisma.vocabularies.update({
        where: { id: vocab.id },
        data: {
          is_delete: "0",
          meaning: meaning.trim(),
          ipa: ipa ? ipa.trim() : vocab.ipa,
          example_sentence: exampleSentence ? exampleSentence.trim() : vocab.example_sentence
        }
      });
    }
  }

  const saved = await prisma.user_saved_vocabularies.upsert({
    where: {
      user_id_vocabulary_id: {
        user_id: userId,
        vocabulary_id: vocab.id
      }
    },
    update: {
      ...(personalNote !== undefined && { personal_note: personalNote || null })
    },
    create: {
      user_id: userId,
      vocabulary_id: vocab.id,
      personal_note: personalNote || null
    },
    include: {
      vocabulary: true
    }
  });

  const existingProgress = await prisma.user_vocabulary_progress.findFirst({
    where: {
      user_id: userId,
      vocabulary_id: vocab.id,
      is_delete: "0"
    }
  });

  if (!existingProgress) {
    await prisma.user_vocabulary_progress.create({
      data: {
        user_id: userId,
        vocabulary_id: vocab.id,
        repetitions: 0,
        interval_days: 0,
        ease_factor: 2.5,
        next_review_date: new Date(),
        status: "learning"
      }
    });
  }

  return sendSuccess(res, saved, {
    status: 201,
    message: "Đã lưu từ vựng vào sổ tay và hàng đợi ôn tập SM-2"
  });
};
