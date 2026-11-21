const aiService = require("./ai.service");

exports.processAiQuestions = async (vocabularyList, config) => {
  const { question_types } = config;
  const questions = [];

  for (let i = 0; i < vocabularyList.length; i++) {
    const vocab = vocabularyList[i];
    let aiResult;

    if (question_types === "MULTIPLE_CHOICE") {
      aiResult = await aiService.generateMultipleChoice(vocab);
    } else if (question_types === "CLOZE_TEST") {
      aiResult = await aiService.generateClozeTest(vocab);
    } else {
      const error = new Error("Loại câu hỏi không được hỗ trợ");
      error.statusCode = 400;
      error.code = "VALIDATION_ERROR";
      throw error;
    }

    if (aiResult) {
      questions.push({
        id: Date.now() + i,
        vocabulary_id: vocab.id,
        question_type: question_types,
        question_text: aiResult.question_text,
        correct_answer: aiResult.correct_answer,
        wrong_answers: aiResult.wrong_answers,
        is_ai_generated: true,
        is_approved: false,
      });
    }
  }

  return questions;
};
