const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenerativeModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL_NAME;

  if (!apiKey || !modelName) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: modelName,
    generationConfig: { responseMimeType: 'application/json' }
  });
};

const cleanAiJsonText = (rawText) => {
  let cleaned = rawText.trim();
  if (cleaned.includes('```')) {
    cleaned = cleaned.replace(/```json/gi, '').replace(/```/g, '').trim();
  }
  return cleaned;
};

const generateMultipleChoice = async (vocab) => {
  try {
    const model = getGenerativeModel();
    const prompt = `
      You are an English test creator. Create 1 multiple choice question testing vocabulary.
      Word: "${vocab.word}", Meaning: "${vocab.meaning}", Part of Speech: "${vocab.pos || 'N/A'}"
      
      Requirements:
      1. question_text: A natural English sentence with "___" where the word should be.
      2. correct_answer: The correct word ("${vocab.word}").
      3. wrong_answers: 3 plausible distractors of the SAME part of speech, suitable for CEFR level.

      Return JSON:
      {
        "question_text": "...",
        "correct_answer": "${vocab.word.replace(/"/g, '\\"')}",
        "wrong_answers": ["wrong1", "wrong2", "wrong3"]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    return JSON.parse(text);
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const generateClozeTest = async (vocab) => {
  try {
    const model = getGenerativeModel();
    const exampleSentence =
      vocab.example_sentence ||
      'Many experts believe that regular practice can significantly improve language proficiency.';

    const prompt = `
      You are an English test creator. Create 1 cloze test sentence.
      Word: "${vocab.word}", Meaning: "${vocab.meaning}", Example: "${exampleSentence}"
      
      Requirements:
      1. question_text: A natural sentence with "___" where "${vocab.word}" belongs.
      2. correct_answer: "${vocab.word}".
      3. wrong_answers: 3 distractors of same part of speech.

      Return JSON:
      {
        "question_text": "Sentence with ___",
        "correct_answer": "${vocab.word.replace(/"/g, '\\"')}",
        "wrong_answers": ["distractor1", "distractor2", "distractor3"]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    return JSON.parse(text);
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const generateReadingPassage = async (topic, targetBand = 'B1', targetWords = []) => {
  try {
    const model = getGenerativeModel();
    const wordsStr = targetWords.join(', ');
    const prompt = `
      You are an instructional designer for English language learners.
      Topic: "${topic || 'Professional Communication'}"
      CEFR Target Band: "${targetBand}"
      Target Keywords to incorporate naturally: "${wordsStr}"

      Write an engaging reading passage suitable for CEFR ${targetBand}.
      Return JSON:
      {
        "title": "Passage Title",
        "level": "${targetBand}",
        "content": "Full passage text (150-250 words)",
        "target_vocabularies": ["word1", "word2"]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    return JSON.parse(text);
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const generateBatchQuestions = async (vocabularies, questionType = 'MULTIPLE_CHOICE') => {
  const generated = [];
  for (const vocab of vocabularies) {
    let q;
    if (questionType === 'CLOZE_TEST') {
      q = await generateClozeTest(vocab);
    } else {
      q = await generateMultipleChoice(vocab);
    }
    generated.push({
      vocabulary_id: vocab.id,
      question_type: questionType,
      question_text: q.question_text,
      correct_answer: q.correct_answer,
      wrong_answers: q.wrong_answers,
      options: [q.correct_answer, ...(q.wrong_answers || [])].sort(() => 0.5 - Math.random()),
      is_ai_generated: true,
      is_approved: false
    });
  }
  return generated;
};

const analyzeGrammarError = async (questionText, userAnswer, correctAnswer) => {
  try {
    const model = getGenerativeModel();
    const prompt = `
      Bạn là gia sư AI dạy tiếng Anh thân thiện và sâu sắc.
      Câu hỏi: "${questionText}"
      Học viên trả lời: "${userAnswer}"
      Đáp án đúng: "${correctAnswer}"

      Hãy phân tích ngắn gọn bằng tiếng Việt:
      1. explanation: Giải thích tại sao "${userAnswer}" chưa chính xác và vì sao "${correctAnswer}" là lựa chọn đúng nhất (dưới 60 từ).
      2. error_pattern: Tên loại lỗi (ví dụ: Sai thì động từ, Nhầm từ loại, Sai cấu trúc giới từ).
      3. suggestion: Một mẹo ghi nhớ ngắn gọn (dưới 20 từ).

      Trả về JSON:
      {
        "explanation": "...",
        "error_pattern": "...",
        "suggestion": "..."
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    return JSON.parse(text);
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

module.exports = {
  generateMultipleChoice,
  generateClozeTest,
  generateReadingPassage,
  generateBatchQuestions,
  analyzeGrammarError
};
