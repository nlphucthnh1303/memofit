const ExcelJS = require('exceljs');
const prisma = require('../lib/prisma');
const { notFound, badRequest } = require('../utils/apiResponse');

const VALID_PARTS_OF_SPEECH = [
  'noun',
  'pronoun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'conjunction',
  'interjection',
  'phrase'
];

const readCellText = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    if (Array.isArray(value.richText)) {
      return value.richText.map((part) => part?.text || '').join('').trim();
    }
    if (typeof value.text === 'string') return value.text.trim();
    if (typeof value.hyperlink === 'string') return value.hyperlink.trim();
    if (value.result !== undefined && value.result !== null) return String(value.result).trim();
  }
  return String(value).trim();
};

exports.buildImportTemplateWorkbook = async () => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Vocabularies');
  sheet.columns = [
    { header: 'Từ vựng', key: 'word', width: 20 },
    { header: 'Loại từ', key: 'pos', width: 30 },
    { header: 'IPA', key: 'ipa', width: 20 },
    { header: 'Nghĩa', key: 'meaning', width: 30 },
    { header: 'Câu ví dụ', key: 'example_sentence', width: 20 },
    { header: 'Nghĩa câu ví dụ', key: 'example_meaning', width: 30 },
    { header: 'Audio URL', key: 'audio_url', width: 35 },
    { header: 'Collocations (cách nhau dấu phẩy)', key: 'collocations', width: 35 }
  ];

  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' }
    };
    cell.font = { bold: true };
  });

  sheet.getColumn(2).dataValidation = {
    type: 'list',
    allowBlank: true,
    formulae: [`"${VALID_PARTS_OF_SPEECH.join(',')}"`]
  };

  return workbook;
};

exports.previewImportTemplate = async (file) => {
  if (!file) {
    throw badRequest('Chưa upload file');
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(file.buffer);
  const worksheet = workbook.getWorksheet(1);

  const previewData = [];
  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;

    const word = readCellText(row.getCell(1).value);
    const rawPos = readCellText(row.getCell(2).value);
    const pos = rawPos ? rawPos.toLowerCase() : null;
    const ipa = readCellText(row.getCell(3).value) || null;
    const meaning = readCellText(row.getCell(4).value);
    const example_sentence = readCellText(row.getCell(5).value) || null;
    const example_meaning = readCellText(row.getCell(6).value) || null;
    const audio_url = readCellText(row.getCell(7).value) || null;
    const rawCollocations = readCellText(row.getCell(8).value);
    const collocations = rawCollocations
      ? rawCollocations.split(',').map((s) => s.trim()).filter(Boolean)
      : null;

    const errors = [];
    if (!word) errors.push('Từ vựng không được để trống');
    if (pos && !VALID_PARTS_OF_SPEECH.includes(pos)) {
      errors.push(`Loại từ '${rawPos}' không hợp lệ`);
    }
    if (!meaning) errors.push('Nghĩa không được để trống');

    previewData.push({
      row: rowNumber,
      data: { word, pos, ipa, meaning, example_sentence, example_meaning, audio_url, collocations },
      isValid: errors.length === 0,
      errors
    });
  });

  return previewData;
};

exports.confirmImportTemplate = async ({ collection_id, user_id, vocabularies }) => {
  const coll = await prisma.collections.findFirst({
    where: { id: Number(collection_id), is_delete: '0' }
  });
  if (!coll) {
    throw notFound('Không tìm thấy bộ sưu tập');
  }

  const vocabData = vocabularies.map((item) => {
    const parsedCollocations = Array.isArray(item.collocations)
      ? item.collocations.map((c) => String(c).trim()).filter(Boolean)
      : typeof item.collocations === 'string' && item.collocations.trim()
        ? item.collocations.split(',').map((c) => c.trim()).filter(Boolean)
        : null;
    return {
      collection_id: Number(collection_id),
      word: item.word ? String(item.word) : '',
      pos: item.pos ? String(item.pos) : null,
      ipa: item.ipa ? String(item.ipa) : null,
      meaning: item.meaning ? String(item.meaning) : '',
      example_sentence: item.example_sentence ? String(item.example_sentence) : null,
      example_meaning: item.example_meaning ? String(item.example_meaning) : null,
      audio_url: item.audio_url ? String(item.audio_url).trim() : null,
      collocations: parsedCollocations && parsedCollocations.length > 0 ? parsedCollocations : null
    };
  });

  const result = await prisma.$transaction((tx) =>
    tx.vocabularies.createMany({ data: vocabData, skipDuplicates: true })
  );

  const allVocabs = await prisma.vocabularies.findMany({
    where: {
      collection_id: Number(collection_id),
      word: { in: vocabData.map((v) => v.word) },
      is_delete: '0'
    },
    select: { id: true, word: true, pos: true }
  });

  const vocabMap = new Map();
  allVocabs.forEach((v) => vocabMap.set(`${v.word}|${v.pos}`, v.id));

  const existingProgressList = await prisma.user_vocabulary_progress.findMany({
    where: {
      user_id: Number(user_id),
      vocabulary_id: { in: Array.from(vocabMap.values()) },
      is_delete: '0'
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
        status: 'learning'
      });
    }
  }

  if (progressData.length > 0) {
    await prisma.user_vocabulary_progress.createMany({ data: progressData });
  }

  return result;
};
