const aiService = require('../services/ai.service');
const prisma = require('../lib/prisma');
const integrationConfigService = require('../services/integrationConfig.service');
const { sendSuccess, badRequest } = require('../utils/apiResponse');

const getDefaultTemplates = (modelName) => [
  {
    id: 'TOEIC_LISTENING_PART_1',
    title: 'TOEIC Listening Part 1 · Mô tả tranh',
    model: modelName,
    temperature: 0.6,
    system_prompt: 'Nhiệm vụ: Tạo câu hỏi TOEIC Listening Part 1 gồm 4 câu mô tả ngắn (A, B, C, D) cho một bức tranh công sở/đời sống. Đảm bảo chỉ 1 câu mô tả đúng hành động hoặc trạng thái trong tranh; 3 câu nhiễu dùng bẫy đồng âm, sai chủ ngữ hoặc sai giới từ vị trí.'
  },
  {
    id: 'TOEIC_LISTENING_PART_2',
    title: 'TOEIC Listening Part 2 · Hỏi - Đáp',
    model: modelName,
    temperature: 0.6,
    system_prompt: 'Nhiệm vụ: Tạo câu hỏi TOEIC Listening Part 2 gồm 1 câu hỏi ngắn (Wh-question, Yes/No, hoặc câu đề nghị) và 3 lựa chọn trả lời (A, B, C). Đáp án đúng phải trả lời tự nhiên (có thể gián tiếp); 2 phương án nhiễu dùng bẫy lặp từ hoặc sai thì.'
  },
  {
    id: 'TOEIC_LISTENING_PART_3_4',
    title: 'TOEIC Listening Part 3–4 · Hội thoại & Bài nói',
    model: modelName,
    temperature: 0.7,
    system_prompt: 'Nhiệm vụ: Biên soạn kịch bản hội thoại 2–3 người (Part 3) hoặc bài độc thoại thông báo/hướng dẫn (Part 4) dài 90–140 từ trong bối cảnh công sở, kèm 3 câu hỏi trắc nghiệm 4 lựa chọn (ý chính, chi tiết cụ thể, suy luận/hành động tiếp theo).'
  },
  {
    id: 'TOEIC_READING_PART_5',
    title: 'TOEIC Reading Part 5 · Hoàn thành câu',
    model: modelName,
    temperature: 0.5,
    system_prompt: 'Nhiệm vụ: Tạo câu hỏi TOEIC Reading Part 5 dạng điền vào 1 chỗ trống ("___") trong câu giao tiếp doanh nghiệp, kiểm tra từ loại (word family), thì động từ, giới từ, liên từ hoặc từ vựng theo ngữ cảnh, kèm 4 lựa chọn đồng dạng ngữ pháp và giải thích tiếng Việt.'
  },
  {
    id: 'TOEIC_READING_PART_6',
    title: 'TOEIC Reading Part 6 · Hoàn thành đoạn văn',
    model: modelName,
    temperature: 0.6,
    system_prompt: 'Nhiệm vụ: Biên soạn một văn bản công sở ngắn (email, thông báo nội bộ, thư mời) dài 100–130 từ có 4 chỗ trống đánh số [1]–[4]: 3 chỗ trống kiểm tra ngữ pháp/từ vựng và 1 chỗ trống chọn cả câu phù hợp ngữ cảnh đoạn văn.'
  },
  {
    id: 'TOEIC_READING_PART_7',
    title: 'TOEIC Reading Part 7 · Đọc hiểu văn bản',
    model: modelName,
    temperature: 0.7,
    system_prompt: 'Nhiệm vụ: Tạo bài đọc hiểu TOEIC Part 7 (đoạn đơn, đôi hoặc ba văn bản liên kết như email + hóa đơn/lịch trình) kèm câu hỏi tìm chi tiết, câu hỏi NOT/TRUE, câu hỏi từ đồng nghĩa và câu hỏi suy luận bằng dẫn chứng trong bài.'
  },
  {
    id: 'TOEIC_SPEAKING_PART_1_5',
    title: 'TOEIC Speaking · Đánh giá & Chấm điểm 11 câu',
    model: modelName,
    temperature: 0.4,
    system_prompt: 'Nhiệm vụ: Đánh giá bản ghi lời nói TOEIC Speaking (Part 1 Đọc thành tiếng, Part 2 Mô tả tranh, Part 3 Trả lời câu hỏi, Part 4 Trả lời theo thông tin cho sẵn, Part 5 Trình bày quan điểm) theo phát âm, độ trôi chảy, ngữ pháp, từ vựng và mức độ hoàn thành nhiệm vụ; trả về điểm số và gợi ý diễn đạt tự nhiên.'
  },
  {
    id: 'TOEIC_WRITING_PART_1_3',
    title: 'TOEIC Writing · Chấm điểm 8 câu (Tranh, Email, Luận)',
    model: modelName,
    temperature: 0.4,
    system_prompt: 'Nhiệm vụ: Chấm bài TOEIC Writing theo tiêu chí từng phần: Part 1 (câu 1–5 viết 1 câu mô tả tranh dùng đúng 2 từ khóa cho trước), Part 2 (câu 6–7 trả lời email đủ 3 yêu cầu, văn phong công sở), Part 3 (câu 8 bài luận nêu quan điểm rõ ràng, có lý do và ví dụ).'
  },
  {
    id: 'MULTIPLE_CHOICE',
    title: 'Mẫu Prompt Câu Hỏi Trắc Nghiệm Từ Vựng',
    model: modelName,
    temperature: 0.7,
    system_prompt: 'Nhiệm vụ: Tạo câu hỏi trắc nghiệm 4 lựa chọn kiểm tra từ vựng tiếng Anh theo chuẩn CEFR và ngữ cảnh công sở, gồm 1 đáp án đúng và 3 phương án nhiễu cùng từ loại.'
  },
  {
    id: 'CLOZE_TEST',
    title: 'Mẫu Prompt Điền Vào Chỗ Trống',
    model: modelName,
    temperature: 0.5,
    system_prompt: 'Nhiệm vụ: Tạo câu hỏi điền từ vào chỗ trống ("___") trong câu ngữ cảnh công sở tự nhiên, kèm 3 phương án nhiễu hợp lý cùng từ loại.'
  },
  {
    id: 'READING_PASSAGE',
    title: 'Mẫu Prompt Biên Soạn Bài Đọc Ngữ Cảnh',
    model: modelName,
    temperature: 0.8,
    system_prompt: 'Nhiệm vụ: Biên soạn bài đọc tiếng Anh công sở tự nhiên (90–150 từ) theo cấp độ CEFR mục tiêu và tích hợp đầy đủ danh sách từ vựng đầu vào.'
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

    const modelName =
      (await integrationConfigService.getIntegrationValue('GEMINI_MODEL_NAME', 'GEMINI_MODEL_NAME')) ||
      'gemini-flash-latest';
    return sendSuccess(res, getDefaultTemplates(modelName));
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

    const userId = Number(req.user?.userId || req.user?.id || 0);
    const subscriptionGuard = require('../services/subscriptionGuard.service');
    if (userId) {
      await subscriptionGuard.assertAiQuota(userId);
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

    if (userId) {
      const creditState = await subscriptionGuard.consumeAiCredit(userId, 'READING_AI_TUTOR');
      feedback.aiCreditsRemaining = creditState.aiCreditsRemaining;
    }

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
