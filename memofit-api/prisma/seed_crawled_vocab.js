require('dotenv').config({ quiet: true });
const fs = require('node:fs');
const path = require('node:path');
const prisma = require('../src/lib/prisma');

const CRAWL_ROOT = process.env.CRAWLED_TOEIC_DIR || '/home/thnh/Documents/Projects/give-data-toeic';
const SENG_OUTPUT_DIR = path.join(CRAWL_ROOT, 'output/senglish/toeic-600-essential-words');
const UPLOADS_CRAWLED_VOCAB_DIR = path.resolve(__dirname, '../uploads/crawled/vocab');
const UPLOADS_MOCK_VOCAB_DIR = path.resolve(__dirname, '../uploads/vocab');

const MOCK_COLLECTION_TITLES = [
  'A1 Beginner Foundation Vocabulary',
  'A2 Elementary Practical English',
  'B1 Intermediate Workplace Communication',
  'B2 Upper-Intermediate Academic & Leadership',
  'Office & Workplace Essentials',
  'Business Travel & Transit',
  'Contracts & Negotiations',
  'Finance & Logistics'
];

const UNIT_GROUPS = [
  {
    unit_number: 1,
    title: 'Unit 1 · General Business (Kinh doanh & Hợp đồng)',
    description: 'Bộ 5 chủ đề nền tảng về hợp đồng, tiếp thị, bảo hành, lập kế hoạch kinh doanh và hội nghị.',
    cefr_level: 'B1',
    access_tier: 'FREE',
    setRange: [1, 5],
    grammar_notes: [
      {
        title: 'Word Families (Từ loại hậu tố -tion / -ive / -ly)',
        formula: 'Adv + Verb | Adj + Noun | Verb + Adv',
        explanation: 'TOEIC Part 5 thường kiểm tra phân biệt danh từ, tính từ và trạng từ đứng cạnh động từ hoặc danh từ.',
        examples: [
          'Both companies signed the agreement after a long meeting.',
          'The marketing team launched the campaign effectively.'
        ]
      }
    ]
  },
  {
    unit_number: 2,
    title: 'Unit 2 · Office Issues (Văn phòng & Công nghệ)',
    description: 'Từ vựng thiết yếu về máy tính, thiết bị văn phòng, quy trình nội bộ, điện tử và thư từ.',
    cefr_level: 'A2',
    access_tier: 'FREE',
    setRange: [6, 10],
    grammar_notes: [
      {
        title: 'Prepositions of Deadline (by vs. until)',
        formula: 'by + mốc thời gian (hạn chót) | until + mốc thời gian (kéo dài tới)',
        explanation: 'Dùng by cho hành động hoàn thành trước hạn; dùng until cho trạng thái duy trì liên tục.',
        examples: [
          'Please submit the report by Friday afternoon.',
          'The office will remain open until 6:00 PM.'
        ]
      }
    ]
  },
  {
    unit_number: 3,
    title: 'Unit 3 · Personnel (Tuyển dụng & Nhân sự)',
    description: 'Hệ thống từ vựng về tin tuyển dụng, phỏng vấn, đào tạo, lương thưởng và thăng tiến.',
    cefr_level: 'B1',
    access_tier: 'FREE',
    setRange: [11, 15],
    grammar_notes: []
  },
  {
    unit_number: 4,
    title: 'Unit 4 · Purchasing (Mua sắm, Vận chuyển & Kho vận)',
    description: 'Từ vựng giao dịch thương mại: đặt vật tư, giao nhận hàng hóa, hóa đơn và kiểm kê tồn kho.',
    cefr_level: 'A2',
    access_tier: 'FREE',
    setRange: [16, 20],
    grammar_notes: []
  },
  {
    unit_number: 5,
    title: 'Unit 5 · Financing & Budgeting (Tài chính & Kế toán)',
    description: 'Từ vựng chuyên sâu về ngân hàng, kế toán, đầu tư, thuế và báo cáo tài chính doanh nghiệp.',
    cefr_level: 'B2',
    access_tier: 'PRO',
    setRange: [21, 25],
    grammar_notes: []
  },
  {
    unit_number: 6,
    title: 'Unit 6 · Management Issues (Quản trị & Vận hành)',
    description: 'Từ vựng về cơ sở vật chất, họp hội đồng, kiểm soát chất lượng, phát triển sản phẩm và thuê mướn.',
    cefr_level: 'B2',
    access_tier: 'PRO',
    setRange: [26, 30],
    grammar_notes: []
  },
  {
    unit_number: 7,
    title: 'Unit 7 · Restaurants & Events (Ẩm thực & Sự kiện)',
    description: 'Từ vựng giao tiếp hằng ngày khi chọn nhà hàng, dùng bữa, đặt cơm trưa và tổ chức sự kiện.',
    cefr_level: 'A1',
    access_tier: 'FREE',
    setRange: [31, 35],
    grammar_notes: []
  },
  {
    unit_number: 8,
    title: 'Unit 8 · Travel (Du lịch, Hàng không & Lưu trú)',
    description: 'Từ vựng thực tế về di chuyển, hàng không, tàu hỏa, đặt phòng khách sạn và thuê xe.',
    cefr_level: 'A2',
    access_tier: 'FREE',
    setRange: [36, 40],
    grammar_notes: []
  },
  {
    unit_number: 9,
    title: 'Unit 9 · Entertainment & Media (Giải trí & Truyền thông)',
    description: 'Từ vựng về điện ảnh, sân khấu, âm nhạc, bảo tàng và truyền thông đại chúng.',
    cefr_level: 'B1',
    access_tier: 'FREE',
    setRange: [41, 45],
    grammar_notes: []
  },
  {
    unit_number: 10,
    title: 'Unit 10 · Health (Y tế & Bảo hiểm sức khỏe)',
    description: 'Từ vựng chuyên đề phòng khám, nha khoa, bảo hiểm y tế, bệnh viện và nhà thuốc.',
    cefr_level: 'B2',
    access_tier: 'PRO',
    setRange: [46, 50],
    grammar_notes: []
  }
];

const copyCrawledVocabImages = () => {
  const srcDir = path.join(CRAWL_ROOT, 'media/senglish/toeic-600-essential-words');
  fs.mkdirSync(UPLOADS_CRAWLED_VOCAB_DIR, { recursive: true });
  let copied = 0;
  if (!fs.existsSync(srcDir)) {
    return copied;
  }
  for (const file of fs.readdirSync(srcDir)) {
    const src = path.join(srcDir, file);
    const dst = path.join(UPLOADS_CRAWLED_VOCAB_DIR, file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dst);
      copied += 1;
    }
  }
  return copied;
};

const cleanupMockSvgDir = () => {
  if (!fs.existsSync(UPLOADS_MOCK_VOCAB_DIR)) return 0;
  let removed = 0;
  for (const file of fs.readdirSync(UPLOADS_MOCK_VOCAB_DIR)) {
    if (file.endsWith('.svg')) {
      fs.unlinkSync(path.join(UPLOADS_MOCK_VOCAB_DIR, file));
      removed += 1;
    }
  }
  return removed;
};

const cleanupMockVocabularyData = async () => {
  const mockCollections = await prisma.collections.findMany({
    where: {
      is_system: true,
      title: { in: MOCK_COLLECTION_TITLES }
    },
    select: { id: true }
  });
  const mockCollectionIds = mockCollections.map((c) => c.id);

  let removedMockVocabs = 0;
  if (mockCollectionIds.length > 0) {
    const mockVocabs = await prisma.vocabularies.findMany({
      where: { collection_id: { in: mockCollectionIds } },
      select: { id: true }
    });
    const mockVocabIds = mockVocabs.map((v) => v.id);

    if (mockVocabIds.length > 0) {
      await prisma.user_saved_vocabularies.deleteMany({
        where: { vocabulary_id: { in: mockVocabIds } }
      });
      await prisma.user_vocabulary_progress.deleteMany({
        where: { vocabulary_id: { in: mockVocabIds } }
      });
      await prisma.vocabularies.updateMany({
        where: { id: { in: mockVocabIds } },
        data: { is_delete: '1', lesson_id: null }
      });
      removedMockVocabs = mockVocabIds.length;
    }

    await prisma.speaking_prompts.updateMany({
      where: { collection_id: { in: mockCollectionIds } },
      data: { collection_id: null }
    });
    await prisma.writing_prompts.updateMany({
      where: { collection_id: { in: mockCollectionIds } },
      data: { collection_id: null }
    });
    await prisma.questions.updateMany({
      where: { collection_id: { in: mockCollectionIds }, skill: { not: 'FOUNDATION' } },
      data: { collection_id: null }
    });
    await prisma.collections.updateMany({
      where: { id: { in: mockCollectionIds } },
      data: { is_delete: '1', is_public: false }
    });
  }

  const oldUnits = await prisma.foundation_units.findMany({
    where: {
      unit_number: { in: [1, 2, 3, 4, 5] },
      title: {
        not: { startsWith: 'Unit 1 · General Business' }
      }
    },
    select: { id: true }
  });
  const oldUnitIds = oldUnits.map((u) => u.id);
  if (oldUnitIds.length > 0) {
    await prisma.foundation_lessons.updateMany({
      where: { unit_id: { in: oldUnitIds } },
      data: { is_delete: '1' }
    });
    await prisma.foundation_units.updateMany({
      where: { id: { in: oldUnitIds } },
      data: { is_delete: '1' }
    });
  }

  return {
    removedMockCollections: mockCollectionIds.length,
    removedMockVocabs,
    removedMockUnits: oldUnitIds.length
  };
};

async function seedCrawledVocab(externalPrisma = prisma) {
  const vocabJsonPath = path.join(SENG_OUTPUT_DIR, 'vocabulary.json');
  if (!fs.existsSync(vocabJsonPath)) {
    throw new Error(`Crawled vocabulary.json not found: ${vocabJsonPath}`);
  }

  const copiedImages = copyCrawledVocabImages();
  const removedSvgs = cleanupMockSvgDir();
  const cleanupStats = await cleanupMockVocabularyData();

  const rawData = JSON.parse(fs.readFileSync(vocabJsonPath, 'utf8'));
  const words = Array.isArray(rawData.words) ? rawData.words : [];

  const setsMap = new Map();
  for (const w of words) {
    const order = Number(w.setOrder);
    if (!setsMap.has(order)) {
      setsMap.set(order, {
        setOrder: order,
        setSlug: w.setSlug,
        setTitle: w.setTitle,
        words: []
      });
    }
    setsMap.get(order).words.push(w);
  }

  const counts = { units: 0, collections: 0, lessons: 0, vocabularies: 0 };
  const unitCollectionIds = {};
  const importedVocabs = [];

  for (const unitGroup of UNIT_GROUPS) {
    const [startSet, endSet] = unitGroup.setRange;
    const unitSets = [];
    for (let s = startSet; s <= endSet; s += 1) {
      if (setsMap.has(s)) unitSets.push(setsMap.get(s));
    }

    const firstWordImage = unitSets[0]?.words?.[0]?.imageFile
      ? `/uploads/crawled/vocab/${path.basename(unitSets[0].words[0].imageFile)}`
      : null;

    let unit = await externalPrisma.foundation_units.findFirst({
      where: { unit_number: unitGroup.unit_number, is_delete: '0' }
    });

    const unitBaseData = {
      unit_number: unitGroup.unit_number,
      title: unitGroup.title,
      description: unitGroup.description,
      cefr_level: unitGroup.cefr_level,
      access_tier: unitGroup.access_tier,
      image_url: firstWordImage,
      grammar_notes: unitGroup.grammar_notes,
      order_index: unitGroup.unit_number,
      is_delete: '0'
    };

    if (!unit) {
      unit = await externalPrisma.foundation_units.create({ data: unitBaseData });
    } else {
      unit = await externalPrisma.foundation_units.update({
        where: { id: unit.id },
        data: unitBaseData
      });
    }
    counts.units += 1;

    let primaryUnitCollectionId = null;

    for (let idx = 0; idx < unitSets.length; idx += 1) {
      const setItem = unitSets[idx];
      const lessonNumber = idx + 1;
      const setFirstImage = setItem.words[0]?.imageFile
        ? `/uploads/crawled/vocab/${path.basename(setItem.words[0].imageFile)}`
        : firstWordImage;

      let col = await externalPrisma.collections.findFirst({
        where: {
          title: setItem.setTitle,
          is_system: true
        }
      });

      const colPayload = {
        title: setItem.setTitle,
        description: `${unitGroup.title} · ${setItem.words.length} từ vựng TOEIC thiết yếu`,
        skill_category: 'FOUNDATION',
        cefr_level: unitGroup.cefr_level,
        access_tier: unitGroup.access_tier,
        order_index: setItem.setOrder,
        is_public: true,
        is_system: true,
        is_delete: '0'
      };

      if (!col) {
        col = await externalPrisma.collections.create({ data: colPayload });
      } else {
        col = await externalPrisma.collections.update({
          where: { id: col.id },
          data: colPayload
        });
      }
      counts.collections += 1;

      if (!primaryUnitCollectionId) {
        primaryUnitCollectionId = col.id;
      }

      let lesson = await externalPrisma.foundation_lessons.findFirst({
        where: {
          unit_id: unit.id,
          lesson_number: lessonNumber
        }
      });

      const sampleWordsPreview = setItem.words
        .slice(0, 4)
        .map((w) => w.word)
        .join(', ');

      const lessonPayload = {
        unit_id: unit.id,
        lesson_number: lessonNumber,
        title: setItem.setTitle,
        topic_summary: `${setItem.words.length} từ vựng TOEIC trọng tâm: ${sampleWordsPreview}...`,
        image_url: setFirstImage,
        order_index: lessonNumber,
        access_tier: unitGroup.access_tier,
        is_delete: '0'
      };

      if (!lesson) {
        lesson = await externalPrisma.foundation_lessons.create({ data: lessonPayload });
      } else {
        lesson = await externalPrisma.foundation_lessons.update({
          where: { id: lesson.id },
          data: lessonPayload
        });
      }
      counts.lessons += 1;

      const sortedWords = [...setItem.words].sort((a, b) => Number(a.order) - Number(b.order));
      for (const w of sortedWords) {
        const wordText = String(w.word || '').trim().slice(0, 255);
        const posText = String(w.partOfSpeech || 'noun').trim().slice(0, 50);
        const imageUrl = w.imageFile ? `/uploads/crawled/vocab/${path.basename(w.imageFile)}` : null;

        const vocab = await externalPrisma.vocabularies.upsert({
          where: {
            word_pos_collection_id: {
              word: wordText,
              pos: posText,
              collection_id: col.id
            }
          },
          update: {
            lesson_id: lesson.id,
            ipa: w.ipa ? String(w.ipa).trim().slice(0, 100) : null,
            meaning: w.meaning ? String(w.meaning).trim() : '',
            example_sentence: w.exampleEnglish ? String(w.exampleEnglish).trim() : null,
            example_meaning: w.exampleVietnamese ? String(w.exampleVietnamese).trim() : null,
            image_url: imageUrl,
            is_delete: '0'
          },
          create: {
            collection_id: col.id,
            lesson_id: lesson.id,
            word: wordText,
            pos: posText,
            ipa: w.ipa ? String(w.ipa).trim().slice(0, 100) : null,
            meaning: w.meaning ? String(w.meaning).trim() : '',
            example_sentence: w.exampleEnglish ? String(w.exampleEnglish).trim() : null,
            example_meaning: w.exampleVietnamese ? String(w.exampleVietnamese).trim() : null,
            image_url: imageUrl,
            is_delete: '0'
          }
        });
        counts.vocabularies += 1;
        importedVocabs.push(vocab);
      }
    }

    if (primaryUnitCollectionId) {
      unitCollectionIds[unitGroup.unit_number] = primaryUnitCollectionId;
      await externalPrisma.foundation_units.update({
        where: { id: unit.id },
        data: { collection_id: primaryUnitCollectionId }
      });
    }
  }

  if (unitCollectionIds[2]) {
    await externalPrisma.questions.updateMany({
      where: { skill: 'FOUNDATION', is_delete: '0' },
      data: { collection_id: unitCollectionIds[2] }
    });
  }

  const demoLearner = await externalPrisma.users.findFirst({
    where: { email: 'learner@memofit.vn', is_delete: '0' },
    select: { id: true }
  });
  if (demoLearner && importedVocabs.length > 0) {
    const existingDueCount = await externalPrisma.user_vocabulary_progress.count({
      where: { user_id: demoLearner.id, is_delete: '0' }
    });
    if (existingDueCount === 0) {
      for (const vocab of importedVocabs.slice(0, 6)) {
        await externalPrisma.user_vocabulary_progress.create({
          data: {
            user_id: demoLearner.id,
            vocabulary_id: vocab.id,
            repetitions: 1,
            ease_factor: 2.5,
            interval_days: 1,
            next_review_date: new Date(Date.now() - 3600000),
            status: 'learning',
            is_delete: '0'
          }
        });
      }
    }
  }

  return {
    copiedImages,
    removedSvgs,
    cleanupStats,
    counts
  };
}

module.exports = { seedCrawledVocab };

if (require.main === module) {
  seedCrawledVocab(prisma)
    .then((summary) => {
      console.log('CRAWLED_VOCAB_IMPORT_DONE', JSON.stringify(summary));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
