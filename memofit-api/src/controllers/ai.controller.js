const aiService = require('../services/ai.service');
const promptTemplateService = require('../services/ai/promptTemplate.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId } = require('../utils/requestContext');

exports.generatePassage = async (req, res) => {
  const { topic, targetBand, targetWords } = req.body;
  const result = await aiService.generateReadingPassage(topic, targetBand, targetWords);
  return sendSuccess(res, result);
};

exports.generateQuestions = async (req, res) => {
  const outcome = await promptTemplateService.generateAndSaveQuestions(req.body);
  if (outcome.saved) {
    return sendSuccess(res, outcome.items, {
      status: 201,
      message: `Đã sinh và lưu ${outcome.items.length} câu hỏi vào ngân hàng chờ duyệt`
    });
  }
  return sendSuccess(res, outcome.items);
};

exports.getPromptTemplates = async (req, res) => {
  const templates = await promptTemplateService.getPromptTemplates();
  return sendSuccess(res, templates);
};

exports.updatePromptTemplates = async (req, res) => {
  const templates = await promptTemplateService.updatePromptTemplates(req.body.templates);
  return sendSuccess(res, templates, { message: 'Cập nhật mẫu prompt AI thành công' });
};

exports.analyzeError = async (req, res) => {
  const feedback = await promptTemplateService.analyzeErrorWithTutor(resolveUserId(req), req.body);
  return sendSuccess(res, feedback);
};
