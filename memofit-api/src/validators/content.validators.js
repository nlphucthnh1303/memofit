const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

const vocabIdParamSchema = z.object({
  vocabId: z.coerce.number().int().positive()
});

const collectionIdParamSchema = z.object({
  collection_id: z.coerce.number().int().positive()
});

const vocabularyIdParamSchema = z.object({
  vocabulary_id: z.coerce.number().int().positive()
});

const searchVocabParamSchema = z.object({
  keyword: z.string().min(1),
  limit: z.coerce.number().int().positive()
});

const quizParamSchema = z.object({
  exam_id: z.coerce.number().int().positive(),
  session_id: z.coerce.number().int().positive()
});

const createCollectionSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional().nullable(),
  cover_image: z.string().optional().nullable(),
  user_id: z.coerce.number().int().positive().optional().nullable(),
  skill_category: z.string().max(50).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().nullable(),
  grammar_notes: z.any().optional().nullable(),
  is_public: z.boolean().optional(),
  is_system: z.boolean().optional(),
  order_index: z.coerce.number().int().min(0).optional()
});

const updateCollectionSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional().nullable(),
  cover_image: z.string().optional().nullable(),
  user_id: z.coerce.number().int().positive().optional().nullable(),
  skill_category: z.string().max(50).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().nullable(),
  grammar_notes: z.any().optional().nullable(),
  is_public: z.boolean().optional(),
  is_system: z.boolean().optional(),
  order_index: z.coerce.number().int().min(0).optional()
});

const singleVocabularySchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  lesson_id: z.coerce.number().int().positive().optional().nullable(),
  word: z.string().min(1).max(255),
  meaning: z.string().min(1),
  pos: z.string().max(50).optional().nullable(),
  ipa: z.string().max(100).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  example_sentence: z.string().optional().nullable(),
  example_meaning: z.string().optional().nullable(),
  collocations: z.any().optional().nullable()
});

const createVocabularySchema = z.union([
  singleVocabularySchema,
  z.array(singleVocabularySchema).min(1)
]);

const updateVocabularySchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  lesson_id: z.coerce.number().int().positive().optional().nullable(),
  word: z.string().min(1).max(255).optional(),
  meaning: z.string().min(1).optional(),
  pos: z.string().max(50).optional().nullable(),
  ipa: z.string().max(100).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  example_sentence: z.string().optional().nullable(),
  example_meaning: z.string().optional().nullable(),
  collocations: z.any().optional().nullable()
});

const saveVocabularySchema = z.object({
  vocabularyId: z.coerce.number().int().positive(),
  personalNote: z.string().max(1000).optional()
});

const updateSavedNoteSchema = z.object({
  personalNote: z.string().max(1000).optional().nullable()
});

const personalSaveVocabularySchema = z.object({
  word: z.string().trim().min(1, 'Từ vựng không được để trống').max(100),
  meaning: z.string().trim().min(1, 'Nghĩa không được để trống').max(500),
  pos: z.string().trim().max(50).optional().nullable(),
  ipa: z.string().trim().max(100).optional().nullable(),
  exampleSentence: z.string().trim().max(500).optional().nullable(),
  personalNote: z.string().trim().max(1000).optional().nullable()
});

const confirmImportSchema = z.object({
  collection_id: z.coerce.number().int().positive(),
  user_id: z.coerce.number().int().positive(),
  vocabularies: z.array(z.object({
    word: z.string().min(1),
    meaning: z.string().min(1),
    pos: z.string().optional().nullable(),
    ipa: z.string().optional().nullable(),
    example_sentence: z.string().optional().nullable(),
    example_meaning: z.string().optional().nullable(),
    audio_url: z.string().max(500).optional().nullable(),
    collocations: z.union([z.array(z.string()), z.string()]).optional().nullable()
  })).min(1)
});

const QUESTION_MODES = [
  'LISTEN_TYPE_MEANING',
  'LISTEN_TYPE_WORD',
  'SEE_WORD_TYPE_MEANING',
  'SEE_MEANING_TYPE_WORD',
  'CLOZE_TEST',
  'MULTIPLE_CHOICE',
  'COLLOCATION_MATCHING',
  'SENTENCE_INSERTION',
  'PARAPHRASE',
  'SENTENCE_BUILDING',
  'ERROR_CORRECTION',
  'LISTEN_SELECT',
  'DICTATION',
  'GAP_FILL_AUDIO',
  'SPEAK_READ_ALOUD',
  'SPEAK_DESCRIBE_PICTURE',
  'SPEAK_RESPOND_PROMPT',
  'WRITE_PICTURE_SENTENCE',
  'WRITE_EMAIL_RESPONSE',
  'WRITE_OPINION_ESSAY'
];

const createQuestionSchema = z.object({
  vocabulary_id: z.coerce.number().int().positive().optional().nullable(),
  stage_id: z.coerce.number().int().positive().optional().nullable(),
  passage_id: z.coerce.number().int().positive().optional().nullable(),
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  step_number: z.coerce.number().int().positive().optional().nullable(),
  skill: z.enum(['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional().default('READING'),
  toeic_part: z.string().trim().max(30).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().default('B1'),
  grammar_point: z.string().trim().max(150).optional().nullable(),
  vocabulary_tags: z.any().optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  transcript: z.string().optional().nullable(),
  metadata: z.any().optional().nullable(),
  is_reference: z.boolean().optional(),
  template_id: z.coerce.number().int().positive().optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  question_type: z.enum(QUESTION_MODES),
  question_text: z.string().min(5),
  correct_answer: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(6).optional().nullable(),
  wrong_answers: z.any().optional().nullable(),
  explanation: z.string().optional().nullable(),
  is_ai_generated: z.boolean().optional(),
  is_approved: z.boolean().optional(),
  toeic_band: z.enum(['450', '650', '800+']).optional().nullable()
}).superRefine((data, ctx) => {
  if (data.question_type === 'MULTIPLE_CHOICE') {
    if (!Array.isArray(data.options) || data.options.length < 2 || data.options.length > 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'options phải là mảng từ 2 đến 6 phần tử cho câu hỏi trắc nghiệm',
        path: ['options']
      });
    } else if (!data.options.includes(data.correct_answer)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'options phải chứa correct_answer',
        path: ['options']
      });
    }
  }
});

const updateQuestionSchema = z.object({
  vocabulary_id: z.coerce.number().int().positive().optional().nullable(),
  stage_id: z.coerce.number().int().positive().optional().nullable(),
  passage_id: z.coerce.number().int().positive().optional().nullable(),
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  step_number: z.coerce.number().int().positive().optional().nullable(),
  skill: z.enum(['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional(),
  toeic_part: z.string().trim().max(30).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  grammar_point: z.string().trim().max(150).optional().nullable(),
  vocabulary_tags: z.any().optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  transcript: z.string().optional().nullable(),
  metadata: z.any().optional().nullable(),
  is_reference: z.boolean().optional(),
  template_id: z.coerce.number().int().positive().optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional(),
  question_type: z.enum(QUESTION_MODES).optional(),
  question_text: z.string().min(5).optional(),
  correct_answer: z.string().min(1).optional(),
  options: z.array(z.string().min(1)).min(2).max(6).optional().nullable(),
  wrong_answers: z.any().optional().nullable(),
  explanation: z.string().optional().nullable(),
  is_ai_generated: z.boolean().optional(),
  is_approved: z.boolean().optional(),
  toeic_band: z.enum(['450', '650', '800+']).optional().nullable()
});

const createMultipleQuestionsSchema = z.array(createQuestionSchema).min(1);

const moderateQuestionSchema = z.object({
  is_approved: z.boolean().optional(),
  moderation_status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  rejection_reason: z.string().max(1000).optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional(),
  toeic_band: z.enum(['450', '650', '800+']).optional().nullable(),
  explanation: z.string().optional().nullable(),
  question_text: z.string().min(5).optional(),
  correct_answer: z.string().min(1).optional(),
  wrong_answers: z.any().optional().nullable()
});

const createExamSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional().nullable(),
  exam_type: z.enum(['PART_PRACTICE', 'FULL_MOCK']).optional().default('FULL_MOCK'),
  skill: z.enum(['LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional().nullable(),
  toeic_part: z.string().trim().max(30).optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional().default('DRAFT'),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  total_questions: z.coerce.number().int().positive(),
  time_limit_minutes: z.coerce.number().int().positive(),
  duration_minutes: z.coerce.number().int().positive().optional().nullable(),
  passing_score: z.coerce.number().int().optional().nullable()
});

const updateExamSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional().nullable(),
  exam_type: z.enum(['PART_PRACTICE', 'FULL_MOCK']).optional(),
  skill: z.enum(['LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional().nullable(),
  toeic_part: z.string().trim().max(30).optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  access_tier: z.enum(['FREE', 'PRO']).optional(),
  total_questions: z.coerce.number().int().positive().optional(),
  time_limit_minutes: z.coerce.number().int().positive().optional(),
  duration_minutes: z.coerce.number().int().positive().optional().nullable(),
  passing_score: z.coerce.number().int().optional().nullable()
});

const submitExamSchema = z.object({
  answers: z.array(z.object({
    question_id: z.coerce.number().int().positive(),
    user_answer: z.string()
  }))
});

const createExamQuestionSchema = z.object({
  exam_id: z.coerce.number().int().positive(),
  question_id: z.coerce.number().int().positive(),
  order_index: z.coerce.number().int().nonnegative().optional()
});

const updateExamQuestionSchema = z.object({
  exam_id: z.coerce.number().int().positive().optional(),
  question_id: z.coerce.number().int().positive().optional(),
  order_index: z.coerce.number().int().nonnegative().optional()
});

const createMultipleExamQuestionsSchema = z.array(createExamQuestionSchema).min(1);

const subtitleItemSchema = z.object({
  start_time: z.coerce.number().nonnegative(),
  end_time: z.coerce.number().positive(),
  text_en: z.string().min(1),
  text_vi: z.string().optional().nullable()
}).refine((data) => data.start_time < data.end_time, {
  message: 'start_time phải nhỏ hơn end_time',
  path: ['start_time']
});

const createVideoSchema = z.object({
  title: z.string().min(1).max(255),
  video_url: z.string().url(),
  level: z.string().min(1).max(50),
  category: z.string().min(1).max(100),
  duration_s: z.coerce.number().int().nonnegative().optional().nullable(),
  subtitles: z.array(subtitleItemSchema).optional()
});

const updateVideoSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  video_url: z.string().url().optional(),
  level: z.string().min(1).max(50).optional(),
  category: z.string().min(1).max(100).optional(),
  duration_s: z.coerce.number().int().nonnegative().optional().nullable()
});

const saveSubtitlesSchema = z.object({
  subtitles: z.array(subtitleItemSchema)
});

const ttsBodySchema = z.object({
  text: z.string().trim().min(1, "Nội dung cần đọc không được để trống").max(500, "Nội dung tối đa 500 ký tự")
});

module.exports = {
  idParamSchema,
  vocabIdParamSchema,
  collectionIdParamSchema,
  vocabularyIdParamSchema,
  searchVocabParamSchema,
  quizParamSchema,
  createCollectionSchema,
  updateCollectionSchema,
  singleVocabularySchema,
  createVocabularySchema,
  updateVocabularySchema,
  saveVocabularySchema,
  updateSavedNoteSchema,
  personalSaveVocabularySchema,
  confirmImportSchema,
  createQuestionSchema,
  updateQuestionSchema,
  createMultipleQuestionsSchema,
  moderateQuestionSchema,
  createExamSchema,
  updateExamSchema,
  submitExamSchema,
  createExamQuestionSchema,
  updateExamQuestionSchema,
  createMultipleExamQuestionsSchema,
  subtitleItemSchema,
  createVideoSchema,
  updateVideoSchema,
  saveSubtitlesSchema,
  ttsBodySchema
};
