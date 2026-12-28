const { GoogleGenerativeAI } = require('@google/generative-ai');
const integrationConfigService = require('./integrationConfig.service');

const getGenerativeModel = async () => {
  const apiKey = await integrationConfigService.getIntegrationValue('GEMINI_API_KEY', 'GEMINI_API_KEY');
  const modelName =
    (await integrationConfigService.getIntegrationValue('GEMINI_MODEL_NAME', 'GEMINI_MODEL_NAME')) ||
    'gemini-flash-latest';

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
    const model = await getGenerativeModel();
    const prompt = `
      Task: Create 1 TOEIC multiple-choice vocabulary question in a workplace context.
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
    const model = await getGenerativeModel();
    const exampleSentence =
      vocab.example_sentence ||
      'Many companies believe that clear communication improves team efficiency.';

    const prompt = `
      Task: Create 1 TOEIC cloze test sentence.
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
    const model = await getGenerativeModel();
    const wordsList = Array.isArray(targetWords) && targetWords.length > 0 ? targetWords.join(', ') : 'general business terms';

    const prompt = `
      Task: Write an authentic TOEIC Part 6/7 business passage (email, memo, or announcement) at CEFR level ${targetBand || 'B1'} about "${topic}".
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
  if (!Array.isArray(vocabularies) || vocabularies.length === 0) {
    return [];
  }
  if (vocabularies.length === 1) {
    const vocab = vocabularies[0];
    const generated = questionType === 'CLOZE_TEST'
      ? await generateClozeTest(vocab)
      : await generateMultipleChoice(vocab);
    return [
      {
        vocabulary_id: vocab.id,
        question_type: questionType,
        question_text: generated.question_text,
        correct_answer: generated.correct_answer,
        wrong_answers: generated.wrong_answers,
        options: [generated.correct_answer, ...generated.wrong_answers].sort(() => Math.random() - 0.5)
      }
    ];
  }

  try {
    const model = await getGenerativeModel();
    const vocabList = vocabularies.map((v) => ({
      vocabulary_id: v.id,
      word: v.word,
      meaning: v.meaning,
      pos: v.pos || 'N/A'
    }));
    const taskLabel = questionType === 'CLOZE_TEST' ? 'cloze test sentence' : 'multiple-choice vocabulary question';
    const prompt = `
      Task: Create ${vocabList.length} TOEIC ${taskLabel} items in a workplace context, exactly 1 item for each vocabulary entry below.
      Vocabularies: ${JSON.stringify(vocabList)}

      Requirements for each item:
      1. vocabulary_id: Exact matching vocabulary_id from the input.
      2. question_text: A natural TOEIC sentence with "___" where the word belongs.
      3. correct_answer: The exact "word" from the input.
      4. wrong_answers: 3 plausible distractors of the SAME part of speech.

      Return JSON:
      {
        "items": [
          {
            "vocabulary_id": 1,
            "question_text": "...",
            "correct_answer": "...",
            "wrong_answers": ["wrong1", "wrong2", "wrong3"]
          }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(cleanAiJsonText(result.response.text()));
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    const byId = new Map(items.map((item) => [Number(item.vocabulary_id), item]));

    return vocabularies
      .map((vocab, index) => {
        const item = byId.get(vocab.id) || items[index];
        if (!item || !item.question_text || !Array.isArray(item.wrong_answers)) {
          return null;
        }
        const correctAnswer = item.correct_answer || vocab.word;
        return {
          vocabulary_id: vocab.id,
          question_type: questionType,
          question_text: item.question_text,
          correct_answer: correctAnswer,
          wrong_answers: item.wrong_answers.slice(0, 3),
          options: [correctAnswer, ...item.wrong_answers.slice(0, 3)].sort(() => Math.random() - 0.5)
        };
      })
      .filter(Boolean);
  } catch (err) {
    const status = err?.status === 429 ? 429 : 503;
    const message = err?.status === 429
      ? 'Dịch vụ AI đang vượt giới hạn lượt gọi mỗi phút, vui lòng thử lại sau ít giây'
      : 'Dịch vụ AI hiện không khả dụng';
    const error = new Error(message);
    error.statusCode = status;
    error.code = err?.status === 429 ? 'AI_RATE_LIMITED' : 'AI_UNAVAILABLE';
    throw error;
  }
};

const generateIsomorphicQuestions = async ({
  templateQuestion,
  vocabularies = [],
  count = 3,
  skill,
  toeicPart
}) => {
  try {
    const model = await getGenerativeModel();
    const vocabSummary = vocabularies.length > 0
      ? vocabularies.map((v) => `${v.word} (${v.pos || 'word'} - ${v.meaning})`).join('; ')
      : 'standard TOEIC workplace vocabulary';

    const prompt = `
      Task: Perform Isomorphic Few-Shot TOEIC Question Generation based on the reference template below.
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
    const model = await getGenerativeModel();
    const isSocratic = mode === 'SOCRATIC' && Number(hintLevel) < 2;
    const passageContext = passageContent
      ? `\nNgữ cảnh đoạn văn gốc:\n"""\n${passageContent}\n"""\n`
      : '';

    const prompt = isSocratic
      ? `
      Nhiệm vụ: Tạo gợi ý học tập theo phương pháp Socratic (Scaffolding) cho câu hỏi TOEIC bên dưới.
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
      Nhiệm vụ: Phân tích chi tiết lỗi sai và giải thích đáp án chuẩn TOEIC cho câu hỏi bên dưới.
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
    const model = await getGenerativeModel();
    const keywordsStr = toeicPart === 'WRITING_PART_1' && targetKeywords.length > 0
      ? targetKeywords.join(', ')
      : 'Không áp dụng từ khóa mục tiêu';
    const usedStr = toeicPart === 'WRITING_PART_1'
      ? (usedKeywords.length > 0 ? usedKeywords.join(', ') : 'Chưa dùng đủ 2 từ khóa')
      : 'N/A';
    const rubricInstruction = toeicPart === 'WRITING_PART_1'
      ? 'Rubric Part 1 (Câu 1-5 mô tả tranh): kiểm tra ngữ pháp, đúng nội dung ảnh và dùng đủ đúng 2 từ khóa cho trước (được chia thì/dạng từ).'
      : toeicPart === 'WRITING_PART_2'
        ? 'Rubric Part 2 (Câu 6-7 trả lời email): kiểm tra trả lời đủ 3 nhiệm vụ được yêu cầu và văn phong email công sở tự nhiên.'
        : 'Rubric Part 3 (Câu 8 bài luận nêu quan điểm): kiểm tra tối thiểu 300 từ, lập luận rõ ràng, có lý do và ví dụ minh họa cụ thể.';
    const prompt = `
      Nhiệm vụ: Chấm điểm bài thi TOEIC Writing (Part: ${toeicPart}, mục tiêu CEFR ${level}) theo tiêu chí bên dưới.
      ${rubricInstruction}
      Đề bài: "${promptText}"
      Độ dài khuyến nghị: ${minWords}-${maxWords} từ
      Từ khóa mục tiêu: ${keywordsStr}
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

const assessPronunciation = async ({
  transcript,
  referenceText = '',
  toeicPart = 'SPEAKING_PART_1',
  audioBase64 = null
}) => {
  const [provider, apiKey, region] = await Promise.all([
    integrationConfigService.getIntegrationValue('SPEECH_PROVIDER', 'SPEECH_PROVIDER'),
    integrationConfigService.getIntegrationValue('SPEECH_API_KEY', 'SPEECH_API_KEY'),
    integrationConfigService.getIntegrationValue('SPEECH_REGION', 'SPEECH_REGION')
  ]);

  if (
    String(provider || '').toUpperCase() === 'AZURE' &&
    apiKey &&
    region &&
    audioBase64
  ) {
    const assessmentConfig = {
      ReferenceText: referenceText || transcript,
      GradingSystem: 'HundredMark',
      Granularity: 'Phoneme',
      Dimension: 'Comprehensive',
      EnableProsodyAssessment: true
    };
    const encodedHeader = Buffer.from(JSON.stringify(assessmentConfig)).toString('base64');
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const response = await fetch(
      `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': apiKey,
          'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
          'Pronunciation-Assessment': encodedHeader
        },
        body: audioBuffer
      }
    );
    if (response.ok) {
      const data = await response.json();
      const nBest = Array.isArray(data?.NBest) ? data.NBest[0] : null;
      const pa = nBest?.PronunciationAssessment || {};
      return {
        source: 'AZURE_SPEECH',
        accuracyScore: clampScore(pa.AccuracyScore ?? 75),
        fluencyScore: clampScore(pa.FluencyScore ?? 75),
        prosodyScore: clampScore(pa.ProsodyScore ?? 75),
        completenessScore: clampScore(pa.CompletenessScore ?? 80),
        overallPronunciationScore: clampScore(pa.PronScore ?? pa.AccuracyScore ?? 75)
      };
    }
  }

  const normalizeWords = (str) =>
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

  const spokenWords = normalizeWords(transcript);
  const refWords = normalizeWords(referenceText);

  if (toeicPart === 'SPEAKING_PART_1' && refWords.length > 0) {
    const spokenSet = new Set(spokenWords);
    const matched = refWords.filter((w) => spokenSet.has(w)).length;
    const completeness = Math.round((matched / refWords.length) * 100);
    const lengthRatio = Math.min(1, spokenWords.length / refWords.length);
    const overall = clampScore(Math.round(completeness * 0.75 + lengthRatio * 25));
    return {
      source: 'READ_ALOUD_ALIGNMENT',
      accuracyScore: overall,
      completenessScore: clampScore(completeness),
      overallPronunciationScore: overall
    };
  }

  const uniqueRatio = spokenWords.length > 0 ? new Set(spokenWords).size / spokenWords.length : 0;
  const baseline = clampScore(Math.round(Math.min(100, 55 + spokenWords.length * 0.8 + uniqueRatio * 15)));
  return {
    source: 'TRANSCRIPT_HEURISTIC',
    accuracyScore: baseline,
    completenessScore: baseline,
    overallPronunciationScore: baseline
  };
};

const evaluateSpeaking = async ({
  promptText,
  contextText = '',
  toeicPart = 'SPEAKING_PART_1',
  level = 'B1',
  transcript,
  targetKeywords = [],
  usedKeywords = [],
  pronunciationMetrics = null
}) => {
  try {
    const model = await getGenerativeModel();
    const keywordsStr = targetKeywords.length > 0 ? targetKeywords.join(', ') : 'Không bắt buộc từ khóa';
    const usedStr = usedKeywords.length > 0 ? usedKeywords.join(', ') : 'Chưa dùng từ khóa mục tiêu';
    const pronSummary = pronunciationMetrics
      ? `Chỉ số phát âm từ bộ phân tích (${pronunciationMetrics.source}): Accuracy=${pronunciationMetrics.accuracyScore}, Completeness=${pronunciationMetrics.completenessScore}, Overall=${pronunciationMetrics.overallPronunciationScore}`
      : '';
    const prompt = `
      Nhiệm vụ: Chấm điểm bài nói TOEIC Speaking (${toeicPart}, mục tiêu CEFR ${level}).
      Nhiệm vụ/Đề bài: "${promptText}"
      ${contextText ? `Thông tin bảng/kịch bản: "${contextText}"` : ''}
      ${pronSummary}
      Từ khóa mục tiêu: ${keywordsStr}
      Từ khóa đã xuất hiện trong bài nói: ${usedStr}
      Bản ghi lời nói từ STT (Speech-to-Text) của học viên:
      """
      ${transcript}
      """

      Hãy chấm điểm phát âm, trọng âm, ngữ điệu, ngắt nghỉ và nội dung, phản hồi chi tiết bằng tiếng Việt (giữ câu mẫu tiếng Anh).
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
      pronunciationScore: pronunciationMetrics?.source === 'AZURE_SPEECH'
        ? pronunciationMetrics.overallPronunciationScore
        : clampScore(parsed.pronunciationScore),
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
    const model = await getGenerativeModel();
    const errList = errorPatterns.map((e) => `${e.skill}/${e.toeicPart || ''}: ${e.errorPattern}`).join('; ');
    const vocabList = weakVocabularies.map((v) => `${v.word} (${v.pos || 'word'} - ${v.meaning})`).join('; ');

    const prompt = `
      Task: Generate ${count} personalized TOEIC remediation drill questions targeting the learner's recurring errors and weak vocabulary.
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
  assessPronunciation,
  evaluateSpeaking,
  generateAdaptivePractice
};
