const { generateAiJson, clampScore } = require('./geminiClient');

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

  const parsed = await generateAiJson(prompt);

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
};

module.exports = {
  evaluateParagraph
};
