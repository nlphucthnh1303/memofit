const ExcelJS = require('exceljs');
const prisma = require('../../lib/prisma');
const aiService = require('../ai.service');
const subscriptionGuard = require('../subscriptionGuard.service');
const errorAdaptive = require('../errorAdaptive.service');
const { notFound, badRequest } = require('../../utils/apiResponse');

const parseTemplateRowsFromFile = async (file) => {
  const fileName = String(file.originalname || '').toLowerCase();
  if (fileName.endsWith('.json') || file.mimetype === 'application/json') {
    let parsed;
    try {
      parsed = JSON.parse(file.buffer.toString('utf8'));
    } catch {
      throw badRequest('File JSON không hợp lệ');
    }
    return Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : [];
  }

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(file.buffer);
  } catch {
    throw badRequest('Không thể đọc file Excel (.xlsx)');
  }
  const sheet = workbook.getWorksheet(1);
  if (!sheet) {
    throw badRequest('File Excel không có sheet dữ liệu');
  }

  const rawRows = [];
  sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;
    const val = (idx) => {
      const cell = row.getCell(idx).value;
      return cell === null || cell === undefined ? '' : String(cell).trim();
    };
    const optionsStr = val(7);
    rawRows.push({
      skill: val(1) || 'READING',
      toeic_part: val(2) || null,
      toeic_band: val(3) || null,
      cefr_level: val(4) || 'B1',
      question_type: val(5) || 'MULTIPLE_CHOICE',
      question_text: val(6),
      options: optionsStr ? optionsStr.split('|').map((s) => s.trim()).filter(Boolean) : null,
      correct_answer: val(8),
      explanation: val(9) || null,
      transcript: val(10) || null,
      audio_url: val(11) || null,
      image_url: val(12) || null,
      access_tier: val(13) || 'FREE'
    });
  });

  return rawRows;
};

exports.listReferenceTemplates = async (query = {}) => {
  const where = {
    is_delete: '0',
    is_reference: true
  };
  if (query.skill) where.skill = query.skill;
  if (query.part) where.toeic_part = query.part;

  return prisma.questions.findMany({
    where,
    include: {
      collection: { select: { id: true, title: true } },
      _count: { select: { variants: true } }
    },
    orderBy: [{ skill: 'asc' }, { toeic_part: 'asc' }, { id: 'asc' }]
  });
};

exports.generateIsomorphicDrafts = async (templateId, payload = {}) => {
  const tid = Number(templateId);
  const template = await prisma.questions.findFirst({
    where: { id: tid, is_delete: '0' }
  });
  if (!template) {
    throw notFound('Không tìm thấy câu hỏi mẫu chuẩn (Reference Template)');
  }

  let vocabularies = [];
  if (Array.isArray(payload.vocabularyIds) && payload.vocabularyIds.length > 0) {
    vocabularies = await prisma.vocabularies.findMany({
      where: { id: { in: payload.vocabularyIds.map(Number) }, is_delete: '0' }
    });
  } else if (payload.collectionId || template.collection_id) {
    vocabularies = await prisma.vocabularies.findMany({
      where: {
        collection_id: Number(payload.collectionId || template.collection_id),
        is_delete: '0'
      },
      take: 8
    });
  }

  const count = Number(payload.count || 3);
  const generated = await aiService.generateIsomorphicQuestions({
    templateQuestion: template,
    vocabularies,
    count,
    skill: template.skill,
    toeicPart: template.toeic_part
  });

  if (generated.length === 0) {
    throw badRequest('AI không sinh được câu hỏi đồng dạng hợp lệ');
  }

  if (payload.autoSaveDraft === false) {
    return generated;
  }

  return Promise.all(
    generated.map((item) =>
      prisma.questions.create({
        data: {
          collection_id: payload.collectionId ? Number(payload.collectionId) : template.collection_id,
          passage_id: template.passage_id,
          skill: template.skill || 'READING',
          toeic_part: template.toeic_part,
          cefr_level: template.cefr_level || 'B1',
          toeic_band: template.toeic_band || null,
          grammar_point: item.grammar_point || template.grammar_point,
          vocabulary_tags: item.vocabulary_tags,
          transcript: item.transcript || template.transcript || null,
          image_url: item.image_url || template.image_url || null,
          audio_url: item.audio_url || template.audio_url || null,
          metadata: item.metadata || template.metadata || null,
          question_type: template.question_type,
          question_text: item.question_text,
          options: item.options,
          correct_answer: item.correct_answer,
          wrong_answers: item.wrong_answers,
          explanation: item.explanation,
          access_tier: template.access_tier || 'FREE',
          is_reference: false,
          template_id: template.id,
          is_ai_generated: true,
          is_approved: false,
          moderation_status: 'PENDING',
          is_delete: '0'
        }
      })
    )
  );
};

exports.generateAdaptiveDrill = async (userId, count = 4) => {
  const uid = Number(userId);
  await subscriptionGuard.assertAiQuota(uid);
  const overview = await errorAdaptive.getAdaptiveOverview(uid);

  const errorPatterns = overview.errorLogs.slice(0, 4).map((e) => ({
    skill: e.skill,
    toeicPart: e.toeic_part,
    errorPattern: e.error_pattern
  }));
  const weakVocabularies = overview.weakVocabularies
    .slice(0, 6)
    .map((w) => w.vocabulary)
    .filter(Boolean);

  const items = await aiService.generateAdaptivePractice({
    errorPatterns,
    weakVocabularies,
    count: Number(count || 4)
  });

  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest('AI chưa sinh được câu luyện tập, chưa trừ lượt AI');
  }

  const creditState = await subscriptionGuard.consumeAiCredit(uid, 'ADAPTIVE_DRILL');

  return {
    items,
    targetedErrors: errorPatterns,
    targetedVocabularies: weakVocabularies.map((v) => v.word),
    aiCreditsRemaining: creditState.aiCreditsRemaining
  };
};

exports.importReferenceTemplates = async (file) => {
  if (!file || !file.buffer) {
    throw badRequest('Vui lòng chọn file .json hoặc .xlsx');
  }

  const rawRows = await parseTemplateRowsFromFile(file);
  if (rawRows.length === 0) {
    throw badRequest('File không có dữ liệu câu hỏi mẫu');
  }

  const validRows = [];
  const errors = [];
  rawRows.forEach((item, index) => {
    const qText = String(item.question_text || '').trim();
    const cAns = String(item.correct_answer || '').trim();
    if (qText.length < 5 || !cAns) {
      errors.push(`Dòng ${index + 1}: thiếu question_text (>=5 ký tự) hoặc correct_answer`);
      return;
    }
    validRows.push({
      skill: String(item.skill || 'READING').toUpperCase(),
      toeic_part: item.toeic_part ? String(item.toeic_part).trim() : null,
      toeic_band: ['450', '650', '800+'].includes(String(item.toeic_band)) ? String(item.toeic_band) : null,
      cefr_level: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(String(item.cefr_level)) ? String(item.cefr_level) : 'B1',
      question_type: String(item.question_type || 'MULTIPLE_CHOICE').trim(),
      question_text: qText,
      options: Array.isArray(item.options) && item.options.length >= 2 ? item.options : null,
      correct_answer: cAns,
      explanation: item.explanation ? String(item.explanation).trim() : null,
      transcript: item.transcript ? String(item.transcript).trim() : null,
      audio_url: item.audio_url ? String(item.audio_url).trim() : null,
      image_url: item.image_url ? String(item.image_url).trim() : null,
      access_tier: String(item.access_tier).toUpperCase() === 'PRO' ? 'PRO' : 'FREE',
      is_reference: true,
      is_ai_generated: false,
      is_approved: true,
      moderation_status: 'APPROVED',
      is_delete: '0'
    });
  });

  if (validRows.length === 0) {
    throw badRequest(errors[0] || 'Không có dòng hợp lệ để nhập');
  }

  const created = await prisma.$transaction((tx) =>
    Promise.all(validRows.map((data) => tx.questions.create({ data })))
  );

  return {
    importedCount: created.length,
    skippedCount: errors.length,
    errors,
    items: created
  };
};
