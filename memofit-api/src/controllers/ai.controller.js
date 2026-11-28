const aiService = require('../services/ai.service');
const prisma = require('../lib/prisma');
const { sendSuccess, badRequest } = require('../utils/apiResponse');

const getDefaultTemplates = () => [
  {
    id: 'MULTIPLE_CHOICE',
    title: 'Mẫu Prompt Câu Hỏi Trắc Nghiệm',
    model: process.env.GEMINI_MODEL_NAME,
    temperature: 0.7,
    system_prompt: 'Bạn là chuyên gia khảo thí tiếng Anh tạo câu hỏi trắc nghiệm 4 lựa chọn theo chuẩn CEFR.'
  },
  {
    id: 'CLOZE_TEST',
    title: 'Mẫu Prompt Điền Vào Chỗ Trống',
    model: process.env.GEMINI_MODEL_NAME,
    temperature: 0.5,
    system_prompt: 'Bạn là chuyên gia khảo thí tiếng Anh tạo câu hỏi điền từ vào chỗ trống trong câu ngữ cảnh tự nhiên.'
  },
  {
    id: 'READING_PASSAGE',
    title: 'Mẫu Prompt Biên Soạn Bài Đọc Ngữ Cảnh',
    model: process.env.GEMINI_MODEL_NAME,
    temperature: 0.8,
    system_prompt: 'Bạn là nhà thiết kế chương trình học tiếng Anh, biên soạn bài đọc tự nhiên tích hợp từ vựng mục tiêu.'
  }
];

exports.generatePassage = async (req, res, next) => {
  try {
    const { topic, targetBand, targetWords } = req.body;
    const result = await aiService.generateReadingPassage(topic, targetBand, targetWords);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.generateQuestions = async (req, res, next) => {
  try {
    const { vocabularyIds, questionType = 'MULTIPLE_CHOICE', autoSave = false, stageId = null } = req.body;
    if (!vocabularyIds || !Array.isArray(vocabularyIds) || vocabularyIds.length === 0) {
      throw badRequest('Danh sách vocabularyIds không được để trống');
    }

    const vocabs = await prisma.vocabularies.findMany({
      where: {
        id: { in: vocabularyIds.map((id) => Number(id)) },
        is_delete: '0'
      }
    });

    const generated = await aiService.generateBatchQuestions(vocabs, questionType);

    if (autoSave && generated.length > 0) {
      const created = await Promise.all(
        generated.map((q) =>
          prisma.questions.create({
            data: {
              vocabulary_id: q.vocabulary_id,
              stage_id: stageId ? Number(stageId) : null,
              question_type: q.question_type,
              question_text: q.question_text,
              correct_answer: q.correct_answer,
              wrong_answers: q.wrong_answers,
              options: q.options,
              is_ai_generated: true,
              is_approved: false
            }
          })
        )
      );
      return sendSuccess(res, created, {
        status: 201,
        message: `Đã sinh và lưu ${created.length} câu hỏi vào ngân hàng chờ duyệt`
      });
    }

    return sendSuccess(res, generated);
  } catch (error) {
    return next(error);
  }
};

exports.getPromptTemplates = async (req, res, next) => {
  try {
    const customConfig = await prisma.system_configurations.findUnique({
      where: { config_key: 'AI_PROMPT_TEMPLATES' }
    });

    if (customConfig && customConfig.config_value) {
      try {
        const parsed = JSON.parse(customConfig.config_value);
        return sendSuccess(res, parsed);
      } catch (e) {}
    }

    return sendSuccess(res, getDefaultTemplates());
  } catch (error) {
    return next(error);
  }
};

exports.updatePromptTemplates = async (req, res, next) => {
  try {
    const { templates } = req.body;
    await prisma.system_configurations.upsert({
      where: { config_key: 'AI_PROMPT_TEMPLATES' },
      update: {
        config_value: JSON.stringify(templates),
        description: 'Cấu hình mẫu prompt Gemini AI Studio'
      },
      create: {
        config_key: 'AI_PROMPT_TEMPLATES',
        config_value: JSON.stringify(templates),
        description: 'Cấu hình mẫu prompt Gemini AI Studio'
      }
    });

    return sendSuccess(res, templates, {
      message: 'Cập nhật mẫu prompt AI thành công'
    });
  } catch (error) {
    return next(error);
  }
};

exports.analyzeError = async (req, res, next) => {
  try {
    const {
      questionText,
      userAnswer,
      correctAnswer,
      passageContent = '',
      mode = 'SOCRATIC',
      hintLevel = 1,
      questionId = null
    } = req.body;

    let resolvedPassage = passageContent ? String(passageContent) : '';
    let resolvedQuestion = null;

    if (questionId) {
      resolvedQuestion = await prisma.questions.findFirst({
        where: { id: Number(questionId), is_delete: '0' },
        include: { passage: { select: { content: true } } }
      });
      if (!resolvedPassage && resolvedQuestion?.passage?.content) {
        resolvedPassage = resolvedQuestion.passage.content;
      }
    }

    const feedback = await aiService.analyzeGrammarError(
      questionText.trim(),
      userAnswer.trim(),
      correctAnswer.trim(),
      {
        passageContent: resolvedPassage,
        mode,
        hintLevel
      }
    );

    const userId = Number(req.user?.userId || req.user?.id || 0);
    if (userId && feedback?.error_pattern) {
      const errorAdaptive = require('../services/errorAdaptive.service');
      await errorAdaptive.logUserError({
        userId,
        skill: resolvedQuestion?.skill || 'READING',
        toeicPart: resolvedQuestion?.toeic_part || null,
        errorCategory: 'GRAMMAR',
        errorPattern: feedback.error_pattern,
        sourceType: 'QUIZ',
        questionId: resolvedQuestion?.id || null,
        vocabularyId: resolvedQuestion?.vocabulary_id || null,
        detail: { userAnswer, correctAnswer }
      });
    }

    return sendSuccess(res, feedback);
  } catch (error) {
    return next(error);
  }
};
