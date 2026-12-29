const vocabularyService = require('../services/vocabulary.service');
const vocabularyImportService = require('../services/vocabularyImport.service');
const notebookService = require('../services/notebook.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId } = require('../utils/requestContext');

exports.getVocabularies = async (req, res) => {
  const { items, meta } = await vocabularyService.getVocabularies(req.query);
  return sendSuccess(res, items, { meta, message: 'Lấy danh sách từ vựng thành công' });
};

exports.getVocabulary = async (req, res) => {
  const vocabulary = await vocabularyService.getVocabularyById(req.params.id);
  return sendSuccess(res, vocabulary, { message: 'Lấy thông tin từ vựng thành công' });
};

exports.createVocabulary = async (req, res) => {
  const outcome = await vocabularyService.createVocabulary(req.body);
  if (outcome.isBatch) {
    return sendSuccess(res, outcome.result, {
      status: 201,
      message: `Đã tạo thành công ${outcome.result.count} từ vựng.`
    });
  }
  return sendSuccess(res, outcome.vocabulary, { status: 201, message: 'Tạo từ vựng thành công' });
};

exports.updateVocabulary = async (req, res) => {
  const vocabulary = await vocabularyService.updateVocabulary(req.params.id, req.body);
  return sendSuccess(res, vocabulary, { message: 'Cập nhật từ vựng thành công' });
};

exports.deleteVocabulary = async (req, res) => {
  const vocabulary = await vocabularyService.deleteVocabulary(req.params.id);
  return sendSuccess(res, vocabulary, { message: 'Xóa từ vựng thành công' });
};

exports.getVocabulariesByCollectionId = async (req, res) => {
  const { items, meta } = await vocabularyService.getVocabulariesByCollectionId(req.params.id, req.query);
  return sendSuccess(res, items, { meta, message: 'Lấy thông tin từ vựng thành công' });
};

exports.getVocabulariesDetailByCollectionId = async (req, res) => {
  const { items, meta } = await vocabularyService.getVocabulariesDetailByCollectionId(
    req.params.collection_id,
    resolveUserId(req),
    req.query
  );
  return sendSuccess(res, items, { meta, message: 'Lấy danh sách từ vựng chi tiết thành công' });
};

exports.downloadImportTemplate = async (req, res) => {
  const workbook = await vocabularyImportService.buildImportTemplateWorkbook();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="vocabulary_template.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
};

exports.previewImportTemplate = async (req, res) => {
  const previewData = await vocabularyImportService.previewImportTemplate(req.file);
  return sendSuccess(res, previewData, { message: 'Kiểm tra dữ liệu import thành công' });
};

exports.confirmImportTemplate = async (req, res) => {
  const result = await vocabularyImportService.confirmImportTemplate(req.body);
  return sendSuccess(res, result, { message: 'Nhập dữ liệu thành công' });
};

exports.saveVocabulary = async (req, res) => {
  const saved = await notebookService.saveVocabulary(resolveUserId(req), req.body);
  return sendSuccess(res, saved, { message: 'Lưu từ vựng thành công' });
};

exports.getSavedVocabularies = async (req, res) => {
  const { items, meta } = await notebookService.getSavedVocabularies(resolveUserId(req), req.query);
  return sendSuccess(res, items, { meta });
};

exports.removeSavedVocabulary = async (req, res) => {
  await notebookService.removeSavedVocabulary(resolveUserId(req), req.params.vocabId);
  return sendSuccess(res, null, { message: 'Đã xóa từ vựng khỏi sổ tay' });
};

exports.updateSavedVocabularyNote = async (req, res) => {
  const updated = await notebookService.updateSavedVocabularyNote(
    resolveUserId(req),
    req.params.vocabId,
    req.body.personalNote
  );
  return sendSuccess(res, updated);
};

exports.personalSaveVocabulary = async (req, res) => {
  const saved = await notebookService.personalSaveVocabulary(resolveUserId(req), req.body);
  return sendSuccess(res, saved, {
    status: 201,
    message: 'Đã lưu từ vựng vào sổ tay và hàng đợi ôn tập SM-2'
  });
};
