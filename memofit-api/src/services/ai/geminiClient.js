const { GoogleGenerativeAI } = require('@google/generative-ai');
const integrationConfigService = require('../integrationConfig.service');

const buildAiUnavailableError = (message = 'Dịch vụ AI hiện không khả dụng', code = 'AI_UNAVAILABLE', statusCode = 503) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

const getGenerativeModel = async () => {
  const apiKey = await integrationConfigService.getIntegrationValue('GEMINI_API_KEY', 'GEMINI_API_KEY');
  const modelName =
    (await integrationConfigService.getIntegrationValue('GEMINI_MODEL_NAME', 'GEMINI_MODEL_NAME')) ||
    'gemini-flash-latest';

  if (!apiKey || !modelName) {
    throw buildAiUnavailableError();
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: modelName,
    generationConfig: { responseMimeType: 'application/json' }
  });
};

const cleanAiJsonText = (rawText) => {
  let cleaned = String(rawText || '').trim();
  if (cleaned.includes('```')) {
    cleaned = cleaned.replace(/```json/gi, '').replace(/```/g, '').trim();
  }
  return cleaned;
};

const clampScore = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
};

const generateAiJson = async (prompt, { handleRateLimit = false } = {}) => {
  try {
    const model = await getGenerativeModel();
    const result = await model.generateContent(prompt);
    return JSON.parse(cleanAiJsonText(result.response.text()));
  } catch (err) {
    if (err && err.code === 'AI_UNAVAILABLE') {
      throw err;
    }
    if (handleRateLimit && err?.status === 429) {
      throw buildAiUnavailableError(
        'Dịch vụ AI đang vượt giới hạn lượt gọi mỗi phút, vui lòng thử lại sau ít giây',
        'AI_RATE_LIMITED',
        429
      );
    }
    throw buildAiUnavailableError();
  }
};

module.exports = {
  getGenerativeModel,
  cleanAiJsonText,
  clampScore,
  generateAiJson
};
