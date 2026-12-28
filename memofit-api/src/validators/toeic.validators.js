const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID phải là số nguyên dương')
});

const listPracticeQuerySchema = z.object({
  skill: z.enum(['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING']).optional(),
  part: z.string().trim().max(40).optional(),
  collectionId: z.coerce.number().int().positive().optional(),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  includeUnapproved: z.enum(['true', 'false']).optional(),
  onlyReference: z.enum(['true', 'false']).optional()
});

const submitPracticeSchema = z.object({
  answer: z.union([z.string(), z.array(z.any()), z.record(z.string(), z.any())]),
  responseTimeMs: z.coerce.number().int().min(0).optional().default(0),
  studyTimeSeconds: z.coerce.number().int().min(0).optional().default(0)
});

const grammarNoteItemSchema = z.object({
  title: z.string().min(1),
  formula: z.string().min(1),
  explanation: z.string().min(1),
  examples: z.array(z.string()).default([])
});

const createFoundationUnitSchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  unit_number: z.coerce.number().int().min(1).optional().default(1),
  title: z.string().trim().min(1).max(255),
  description: z.string().max(1000).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().default('A2'),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  image_url: z.string().max(500).optional().nullable(),
  grammar_notes: z.array(grammarNoteItemSchema).optional(),
  order_index: z.coerce.number().int().min(0).optional().default(0)
});

const updateFoundationUnitSchema = createFoundationUnitSchema.partial();

const assignUnitVocabulariesSchema = z.object({
  vocabulary_ids: z.array(z.coerce.number().int().positive()).min(1, 'Vui lòng chọn ít nhất 1 từ vựng'),
  lesson_id: z.coerce.number().int().positive().optional().nullable()
});

const cefrLevelParamSchema = z.object({
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
});

const updateCefrLevelSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().max(1000).optional().nullable()
});

const createFoundationLessonSchema = z.object({
  unit_id: z.coerce.number().int().positive(),
  lesson_number: z.coerce.number().int().min(1).optional().default(1),
  title: z.string().trim().min(1).max(255),
  topic_summary: z.string().max(500).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  order_index: z.coerce.number().int().min(0).optional().default(0),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE')
});

const updateFoundationLessonSchema = createFoundationLessonSchema.partial();

const updateFoundationTopicSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  description: z.string().max(1000).optional().nullable(),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  access_tier: z.enum(['FREE', 'PRO']).optional(),
  grammar_notes: z.array(z.object({
    title: z.string().min(1),
    formula: z.string().min(1),
    explanation: z.string().min(1),
    examples: z.array(z.string()).default([])
  })).optional()
});

const listSpeakingPromptsQuerySchema = z.object({
  part: z.string().trim().max(40).optional(),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  collectionId: z.coerce.number().int().positive().optional()
});

const createSpeakingPromptSchema = z.object({
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  toeic_part: z.enum(['SPEAKING_PART_1', 'SPEAKING_PART_2', 'SPEAKING_PART_3', 'SPEAKING_PART_4', 'SPEAKING_PART_5']).default('SPEAKING_PART_1'),
  title: z.string().trim().min(1).max(255),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).default('B1'),
  prompt_text: z.string().trim().min(5),
  context_text: z.string().optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  audio_url: z.string().max(500).optional().nullable(),
  prep_seconds: z.coerce.number().int().min(0).max(120).optional().default(45),
  speak_seconds: z.coerce.number().int().min(5).max(180).optional().default(45),
  target_keywords: z.array(z.string().trim().min(1)).optional(),
  sample_answer: z.string().optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('PRO'),
  is_reference: z.boolean().optional().default(false)
});

const updateSpeakingPromptSchema = createSpeakingPromptSchema.partial();

const createSpeakingSubmissionSchema = z.object({
  promptId: z.coerce.number().int().positive().optional().nullable(),
  transcript: z.string().trim().min(1, 'Nội dung bài nói không được để trống').max(4000),
  durationSeconds: z.coerce.number().int().min(0).max(300).optional().default(30),
  targetKeywords: z.array(z.string().trim().min(1)).optional(),
  audioBase64: z.string().max(10000000).optional().nullable()
});

const generateIsomorphicSchema = z.object({
  count: z.coerce.number().int().min(1).max(10).optional().default(3),
  collectionId: z.coerce.number().int().positive().optional(),
  vocabularyIds: z.array(z.coerce.number().int().positive()).optional(),
  autoSaveDraft: z.boolean().optional().default(true)
});

const generateAdaptiveDrillSchema = z.object({
  count: z.coerce.number().int().min(1).max(8).optional().default(4)
});

module.exports = {
  idParamSchema,
  listPracticeQuerySchema,
  submitPracticeSchema,
  createFoundationUnitSchema,
  updateFoundationUnitSchema,
  assignUnitVocabulariesSchema,
  cefrLevelParamSchema,
  updateCefrLevelSchema,
  createFoundationLessonSchema,
  updateFoundationLessonSchema,
  updateFoundationTopicSchema,
  listSpeakingPromptsQuerySchema,
  createSpeakingPromptSchema,
  updateSpeakingPromptSchema,
  createSpeakingSubmissionSchema,
  generateIsomorphicSchema,
  generateAdaptiveDrillSchema
};
