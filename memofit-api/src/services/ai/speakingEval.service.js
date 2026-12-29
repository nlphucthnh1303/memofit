const integrationConfigService = require('../integrationConfig.service');
const { generateAiJson, clampScore } = require('./geminiClient');

const normalizeWords = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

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

  const parsed = await generateAiJson(prompt);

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
};

module.exports = {
  assessPronunciation,
  evaluateSpeaking
};
