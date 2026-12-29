const { generateAiJson } = require('./geminiClient');

const analyzeGrammarError = async (
  questionText,
  userAnswer,
  correctAnswer,
  { passageContent = '', mode = 'SOCRATIC', hintLevel = 1 } = {}
) => {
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

  const parsed = await generateAiJson(prompt);
  return {
    explanation: String(parsed.explanation || '').trim(),
    error_pattern: String(parsed.error_pattern || '').trim(),
    suggestion: String(parsed.suggestion || '').trim(),
    evidence_clue: String(parsed.evidence_clue || '').trim(),
    revealAnswer: !isSocratic
  };
};

const generateAdaptivePractice = async ({ errorPatterns = [], weakVocabularies = [], count = 4 }) => {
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

  const parsed = await generateAiJson(prompt);
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return items.slice(0, count).filter((i) => i.question_text && i.correct_answer && Array.isArray(i.options));
};

module.exports = {
  analyzeGrammarError,
  generateAdaptivePractice
};
