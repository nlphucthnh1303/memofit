const TOEIC_PART_QUESTION_COUNTS = {
  PART_1: 6,
  PART_2: 25,
  PART_3: 39,
  PART_4: 30,
  PART_5: 30,
  PART_6: 16,
  PART_7: 54
};

const sanitizeQuestionForLearner = (question, isPro) => {
  const isLocked = String(question.access_tier || 'FREE').toUpperCase() === 'PRO' && !isPro;
  if (isLocked) {
    return {
      id: question.id,
      skill: question.skill,
      toeic_part: question.toeic_part,
      cefr_level: question.cefr_level,
      grammar_point: question.grammar_point,
      question_type: question.question_type,
      access_tier: question.access_tier,
      isLocked: true,
      question_text: 'Nội dung nâng cao dành cho tài khoản PRO',
      options: null,
      image_url: null,
      audio_url: null,
      transcript: null,
      passage: null,
      exam: question.exam || null
    };
  }
  const { correct_answer, wrong_answers, explanation, ...rest } = question;
  return {
    ...rest,
    isLocked: false
  };
};

module.exports = {
  TOEIC_PART_QUESTION_COUNTS,
  sanitizeQuestionForLearner
};
