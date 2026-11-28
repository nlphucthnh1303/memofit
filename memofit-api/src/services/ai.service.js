const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenerativeModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL_NAME || 'gemini-2.5-flash';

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

const clampScore = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
};

const generateMultipleChoice = async (vocab) => {
  try {
    const model = getGenerativeModel();
    const prompt = `
      You are a TOEIC test creator. Create 1 multiple choice question testing vocabulary in a workplace context.
      Word: "${vocab.word}", Meaning: "${vocab.meaning}", Part of Speech: "${vocab.pos || 'N/A'}"
      
      Requirements:
      1. question_text: A natural TOEIC sentence with "___" where the word should be.
      2. correct_answer: The correct word ("${vocab.word}").
      3. wrong_answers: 3 plausible distractors of the SAME part of speech.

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
      'Many companies believe that clear communication improves team efficiency.';

    const prompt = `
      You are a TOEIC test creator. Create 1 cloze test sentence.
      Word: "${vocab.word}", Meaning: "${vocab.meaning}", Example: "${exampleSentence}"
      
      Requirements:
      1. question_text: A natural business sentence with "___" where "${vocab.word}" belongs.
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

const generateReadingPassage = async (topic, targetBand, targetWords = []) => {
  try {
    const model = getGenerativeModel();
    const wordsList = Array.isArray(targetWords) && targetWords.length > 0 ? targetWords.join(', ') : 'general business terms';

    const prompt = `
      You are a TOEIC Reading curriculum author. Write an authentic TOEIC Part 6/7 business passage (email, memo, or announcement) at CEFR level ${targetBand || 'B1'} about "${topic}".
      Naturally incorporate these target words: ${wordsList}.
      Length: 90 to 150 words.

      Return JSON:
      {
        "title": "Short professional title",
        "content": "Full passage text...",
        "highlighted_words": ["word1", "word2"]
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
  const results = [];
  for (const vocab of vocabularies) {
    let generated;
    if (questionType === 'CLOZE_TEST') {
      generated = await generateClozeTest(vocab);
    } else {
      generated = await generateMultipleChoice(vocab);
    }
    results.push({
      vocabulary_id: vocab.id,
      question_type: questionType,
      question_text: generated.question_text,
      correct_answer: generated.correct_answer,
      wrong_answers: generated.wrong_answers,
      options: [generated.correct_answer, ...generated.wrong_answers].sort(() => Math.random() - 0.5)
    });
  }
  return results;
};

const generateIsomorphicQuestions = async ({
  templateQuestion,
  vocabularies = [],
  count = 3,
  skill,
  toeicPart
}) => {
  try {
    const model = getGenerativeModel();
    const vocabSummary = vocabularies.length > 0
      ? vocabularies.map((v) => `${v.word} (${v.pos || 'word'} - ${v.meaning})`).join('; ')
      : 'standard TOEIC workplace vocabulary';

    const prompt = `
      You are a senior TOEIC exam item writer performing Isomorphic Few-Shot Question Generation.
      Analyze this verified Reference Template closely (exact structure, trap style, difficulty, and grammar focus):
      - Skill: ${skill || templateQuestion.skill || 'READING'}
      - TOEIC Part: ${toeicPart || templateQuestion.toeic_part || 'PART_5'}
      - Question Type: ${templateQuestion.question_type}
      - Grammar Focus: ${templateQuestion.grammar_point || 'General TOEIC grammar'}
      - Template Question: "${templateQuestion.question_text}"
      - Template Options: ${JSON.stringify(templateQuestion.options || [])}
      - Template Correct Answer: "${templateQuestion.correct_answer}"
      - Template Explanation: "${templateQuestion.explanation || ''}"

      Target Vocabulary from Learner Foundation: ${vocabSummary}

      Generate ${count} BRAND-NEW isomorphic TOEIC items in completely new workplace scenarios (e.g., logistics, contracts, travel, HR, finance) preserving the EXACT grammatical trap pattern and option plausibility of the reference template.

      Return JSON:
      {
        "items": [
          {
            "question_text": "...",
            "options": ["...", "...", "...", "..."],
            "correct_answer": "...",
            "explanation": "Giải thích ngắn gọn bằng tiếng Việt lý do đáp án đúng và bẫy đáp án sai",
            "grammar_point": "...",
            "vocabulary_tags": ["word1", "word2"]
          }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed.items) ? parsed.items : [];

    return items.slice(0, count).map((item) => {
      const options = Array.isArray(item.options) ? item.options.map((o) => String(o).trim()).filter(Boolean) : [];
      const correct = String(item.correct_answer || '').trim();
      const wrong = options.filter((o) => o !== correct);
      return {
        question_text: String(item.question_text || '').trim(),
        options: options.length > 0 ? options : null,
        correct_answer: correct,
        wrong_answers: wrong.length > 0 ? wrong : null,
        explanation: String(item.explanation || '').trim(),
        grammar_point: String(item.grammar_point || templateQuestion.grammar_point || '').trim(),
        vocabulary_tags: Array.isArray(item.vocabulary_tags) ? item.vocabulary_tags : []
      };
    }).filter((i) => i.question_text && i.correct_answer);
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const analyzeGrammarError = async (
  questionText,
  userAnswer,
  correctAnswer,
  { passageContent = '', mode = 'SOCRATIC', hintLevel = 1 } = {}
) => {
  try {
    const model = getGenerativeModel();
    const isSocratic = mode === 'SOCRATIC' && Number(hintLevel) < 2;
    const passageContext = passageContent
      ? `\nNgữ cảnh đoạn văn gốc:\n"""\n${passageContent}\n"""\n`
      : '';

    const prompt = isSocratic
      ? `
      Bạn là gia sư AI dạy tiếng Anh TOEIC áp dụng phương pháp gợi mở Socratic (Scaffolding).
      TUYỆT ĐỐI KHÔNG tiết lộ trực tiếp đáp án đúng ("${correctAnswer}") trong câu gợi ý!
      ${passageContext}
      Câu hỏi: "${questionText}"
      Học viên chọn: "${userAnswer}"
      Đáp án đúng (chỉ dùng để tự đối chiếu, không nói ra): "${correctAnswer}"

      Hãy dẫn dắt bằng tiếng Việt:
      1. explanation: Chỉ ra dấu hiệu ngữ pháp hoặc manh mối dẫn chứng (ví dụ: nhìn từ đứng trước/sau chỗ trống hoặc câu tương ứng trong đoạn văn) để học viên tự suy ra lỗi sai của "${userAnswer}" (dưới 55 từ, KHÔNG ghi đáp án "${correctAnswer}").
      2. error_pattern: Tên loại lỗi (ví dụ: "Nhầm từ loại (-ly/-ive)", "Sai giới từ chỉ thời gian", "Suy luận sai dẫn chứng").
      3. suggestion: Một câu hỏi gợi mở Socratic ngắn gọn để học viên tự kiểm tra lại (dưới 25 từ).
      4. evidence_clue: Trích ngắn cụm từ manh mối trong câu/đoạn văn (nếu có).

      Trả về JSON:
      {
        "explanation": "...",
        "error_pattern": "...",
        "suggestion": "...",
        "evidence_clue": "..."
      }
    `
      : `
      Bạn là gia sư AI dạy tiếng Anh TOEIC chuyên sâu.
      ${passageContext}
      Câu hỏi: "${questionText}"
      Học viên chọn: "${userAnswer}"
      Đáp án đúng: "${correctAnswer}"

      Hãy phân tích chi tiết bằng tiếng Việt:
      1. explanation: Giải thích rõ tại sao "${userAnswer}" chưa chính xác dựa trên cấu trúc/dẫn chứng trong bài và vì sao "${correctAnswer}" là đáp án đúng (dưới 75 từ).
      2. error_pattern: Tên loại lỗi ngữ pháp/từ vựng.
      3. suggestion: Một mẹo ghi nhớ thực chiến TOEIC ngắn gọn (dưới 25 từ).
      4. evidence_clue: Câu hoặc cụm dẫn chứng cụ thể.

      Trả về JSON:
      {
        "explanation": "...",
        "error_pattern": "...",
        "suggestion": "...",
        "evidence_clue": "..."
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    const parsed = JSON.parse(text);
    return {
      explanation: String(parsed.explanation || '').trim(),
      error_pattern: String(parsed.error_pattern || '').trim(),
      suggestion: String(parsed.suggestion || '').trim(),
      evidence_clue: String(parsed.evidence_clue || '').trim(),
      revealAnswer: !isSocratic
    };
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const evaluateParagraph = async ({
  promptText,
  level = 'B1',
  toeicPart = 'WRITING_PART_3',
  content,
  targetKeywords = [],
  usedKeywords = [],
  minWords = 60,
  maxWords = 150
}) => {
  try {
    const model = getGenerativeModel();
    const keywordsStr = targetKeywords.length > 0 ? targetKeywords.join(', ') : 'Không bắt buộc từ khóa cố định';
    const usedStr = usedKeywords.length > 0 ? usedKeywords.join(', ') : 'Chưa sử dụng từ khóa mục tiêu nào';
    const prompt = `
      Bạn là giám khảo chấm thi TOEIC Writing (Part: ${toeicPart}, mục tiêu CEFR ${level}).
      Đề bài: "${promptText}"
      Độ dài khuyến nghị: ${minWords}-${maxWords} từ
      Từ khóa mục tiêu bắt buộc: ${keywordsStr}
      Từ khóa học viên đã dùng: ${usedStr}
      Bài viết của học viên:
      """
      ${content}
      """

      Hãy chấm điểm nghiêm túc theo Rubric TOEIC Writing và phản hồi chi tiết bằng tiếng Việt (giữ các cụm sửa lỗi và từ vựng gợi ý bằng tiếng Anh).
      Trả về JSON đúng cấu trúc:
      {
        "overallScore": 0-100,
        "grammarScore": 0-100,
        "vocabularyScore": 0-100,
        "coherenceScore": 0-100,
        "summary": "Nhận xét tổng quan 2-3 câu ngắn gọn, thực tế bằng tiếng Việt",
        "strengths": ["Điểm mạnh 1", "Điểm mạnh 2"],
        "corrections": [
          {
            "original": "cụm từ hoặc câu gốc trong bài",
            "corrected": "cách viết chuẩn tự nhiên hơn",
            "reason": "giải thích ngắn gọn bằng tiếng Việt",
            "type": "grammar"
          }
        ],
        "suggestedWords": [
          {
            "word": "từ vựng hoặc collocation nên học",
            "pos": "noun|verb|adjective|adverb|phrase",
            "ipa": "/.../",
            "meaning": "nghĩa tiếng Việt",
            "exampleSentence": "một câu ví dụ ngắn bằng tiếng Anh"
          }
        ],
        "modelRewrite": "Bài viết lại hoàn chỉnh chuẩn văn phong TOEIC (${toeicPart}), giữ nguyên ý chính của học viên và lồng ghép tự nhiên các từ khóa mục tiêu"
      }
      Lưu ý: "type" trong "corrections" chỉ được là một trong "grammar", "vocabulary", "style".
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    const parsed = JSON.parse(text);

    return {
      overallScore: clampScore(parsed.overallScore),
      grammarScore: clampScore(parsed.grammarScore),
      vocabularyScore: clampScore(parsed.vocabularyScore),
      coherenceScore: clampScore(parsed.coherenceScore),
      summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.filter((item) => typeof item === 'string' && item.trim())
        : [],
      corrections: Array.isArray(parsed.corrections)
        ? parsed.corrections
            .filter((item) => item && typeof item.original === 'string' && typeof item.corrected === 'string')
            .map((item) => ({
              original: item.original.trim(),
              corrected: item.corrected.trim(),
              reason: typeof item.reason === 'string' ? item.reason.trim() : '',
              type: ['grammar', 'vocabulary', 'style'].includes(item.type) ? item.type : 'grammar'
            }))
        : [],
      suggestedWords: Array.isArray(parsed.suggestedWords)
        ? parsed.suggestedWords
            .filter((item) => item && typeof item.word === 'string' && typeof item.meaning === 'string')
            .map((item) => ({
              word: item.word.trim(),
              pos: typeof item.pos === 'string' ? item.pos.trim() : 'phrase',
              ipa: typeof item.ipa === 'string' ? item.ipa.trim() : '',
              meaning: item.meaning.trim(),
              exampleSentence: typeof item.exampleSentence === 'string' ? item.exampleSentence.trim() : ''
            }))
        : [],
      modelRewrite: typeof parsed.modelRewrite === 'string' ? parsed.modelRewrite.trim() : ''
    };
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const evaluateSpeaking = async ({
  promptText,
  contextText = '',
  toeicPart = 'SPEAKING_PART_1',
  level = 'B1',
  transcript,
  targetKeywords = [],
  usedKeywords = []
}) => {
  try {
    const model = getGenerativeModel();
    const keywordsStr = targetKeywords.length > 0 ? targetKeywords.join(', ') : 'Không bắt buộc từ khóa';
    const usedStr = usedKeywords.length > 0 ? usedKeywords.join(', ') : 'Chưa dùng từ khóa mục tiêu';
    const prompt = `
      Bạn là giám khảo chấm thi TOEIC Speaking (${toeicPart}, mục tiêu CEFR ${level}).
      Nhiệm vụ/Đề bài: "${promptText}"
      ${contextText ? `Thông tin bảng/kịch bản: "${contextText}"` : ''}
      Từ khóa mục tiêu: ${keywordsStr}
      Từ khóa đã xuất hiện trong bài nói: ${usedStr}
      Bản ghi lời nói từ STT (Speech-to-Text) của học viên:
      """
      ${transcript}
      """

      Hãy chấm điểm và phản hồi chi tiết bằng tiếng Việt (giữ câu mẫu tiếng Anh).
      Trả về JSON:
      {
        "overallScore": 0-100,
        "fluencyScore": 0-100,
        "pronunciationScore": 0-100,
        "grammarScore": 0-100,
        "vocabularyScore": 0-100,
        "summary": "Nhận xét ngắn gọn 2-3 câu bằng tiếng Việt",
        "strengths": ["Điểm mạnh 1"],
        "improvements": [
          {
            "spoken": "cụm học viên nói chưa tự nhiên hoặc sai",
            "better": "cách diễn đạt tự nhiên hơn",
            "reason": "lý do ngắn gọn bằng tiếng Việt"
          }
        ],
        "errorPatterns": ["Tên lỗi ngắn gọn để lưu vào nhật ký luyện tập nếu có"],
        "suggestedResponse": "Câu trả lời mẫu tự nhiên chuẩn TOEIC Speaking"
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    const parsed = JSON.parse(text);

    return {
      overallScore: clampScore(parsed.overallScore),
      fluencyScore: clampScore(parsed.fluencyScore),
      pronunciationScore: clampScore(parsed.pronunciationScore),
      grammarScore: clampScore(parsed.grammarScore),
      vocabularyScore: clampScore(parsed.vocabularyScore),
      summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.filter((s) => typeof s === 'string') : [],
      improvements: Array.isArray(parsed.improvements)
        ? parsed.improvements.filter((i) => i && typeof i.spoken === 'string' && typeof i.better === 'string')
        : [],
      errorPatterns: Array.isArray(parsed.errorPatterns)
        ? parsed.errorPatterns.filter((e) => typeof e === 'string' && e.trim())
        : [],
      suggestedResponse: typeof parsed.suggestedResponse === 'string' ? parsed.suggestedResponse.trim() : ''
    };
  } catch (err) {
    const error = new Error('Dịch vụ AI hiện không khả dụng');
    error.statusCode = 503;
    error.code = 'AI_UNAVAILABLE';
    throw error;
  }
};

const generateAdaptivePractice = async ({ errorPatterns = [], weakVocabularies = [], count = 4 }) => {
  try {
    const model = getGenerativeModel();
    const errList = errorPatterns.map((e) => `${e.skill}/${e.toeicPart || ''}: ${e.errorPattern}`).join('; ');
    const vocabList = weakVocabularies.map((v) => `${v.word} (${v.pos || 'word'} - ${v.meaning})`).join('; ');

    const prompt = `
      You are an adaptive TOEIC tutor generating personalized remediation drills.
      Learner's recurring errors: ${errList || 'word families and prepositions'}
      Learner's weak vocabulary: ${vocabList || 'schedule, confirm, shipment, agreement'}

      Generate ${count} targeted TOEIC Part 5 / Cloze multiple-choice questions addressing those exact weaknesses.
      Return JSON:
      {
        "items": [
          {
            "skill": "READING",
            "toeic_part": "PART_5",
            "grammar_point": "...",
            "question_text": "...",
            "options": ["...", "...", "...", "..."],
            "correct_answer": "...",
            "explanation": "Giải thích ngắn gọn bằng tiếng Việt"
          }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = cleanAiJsonText(result.response.text());
    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    return items.slice(0, count).filter((i) => i.question_text && i.correct_answer && Array.isArray(i.options));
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
  generateIsomorphicQuestions,
  analyzeGrammarError,
  evaluateParagraph,
  evaluateSpeaking,
  generateAdaptivePractice
};
