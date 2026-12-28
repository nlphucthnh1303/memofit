const { z } = require('zod');

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const WRITING_PARTS = ['WRITING_PART_1', 'WRITING_PART_2', 'WRITING_PART_3'];

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID phải là số nguyên dương')
});

const listWritingPromptsQuerySchema = z.object({
  level: z.enum(CEFR_LEVELS).optional(),
  toeicPart: z.enum(WRITING_PARTS).optional(),
  collectionId: z.coerce.number().int().positive().optional(),
  stageId: z.coerce.number().int().positive().optional()
});

const createWritingPromptSchema = z.object({
  title: z.string().trim().min(1).max(255),
  level: z.enum(CEFR_LEVELS).optional().default('B1'),
  toeic_part: z.enum(WRITING_PARTS).optional().default('WRITING_PART_3'),
  image_url: z.string().max(500).optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional().default('FREE'),
  is_reference: z.boolean().optional().default(false),
  prompt_text: z.string().trim().min(5),
  target_keywords: z.array(z.string().trim().min(1)).optional(),
  outline_hints: z.array(z.string().trim().min(1)).optional(),
  model_answer: z.string().optional().nullable(),
  min_words: z.coerce.number().int().min(5).max(500).optional(),
  max_words: z.coerce.number().int().min(10).max(1000).optional(),
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  stage_id: z.coerce.number().int().positive().optional().nullable()
}).superRefine((data, ctx) => {
  if (data.toeic_part === 'WRITING_PART_1') {
    if (!Array.isArray(data.target_keywords) || data.target_keywords.length !== 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Writing Part 1 (câu 1-5) bắt buộc có đúng 2 từ khóa',
        path: ['target_keywords']
      });
    }
  }
});

const updateWritingPromptSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  level: z.enum(CEFR_LEVELS).optional(),
  toeic_part: z.enum(WRITING_PARTS).optional(),
  image_url: z.string().max(500).optional().nullable(),
  access_tier: z.enum(['FREE', 'PRO']).optional(),
  is_reference: z.boolean().optional(),
  prompt_text: z.string().trim().min(5).optional(),
  target_keywords: z.array(z.string().trim().min(1)).optional(),
  outline_hints: z.array(z.string().trim().min(1)).optional(),
  model_answer: z.string().optional().nullable(),
  min_words: z.coerce.number().int().min(5).max(500).optional(),
  max_words: z.coerce.number().int().min(10).max(1000).optional(),
  collection_id: z.coerce.number().int().positive().optional().nullable(),
  stage_id: z.coerce.number().int().positive().optional().nullable()
});

const listWritingSubmissionsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
  status: z.enum(['DRAFT', 'EVALUATED']).optional()
});

const createWritingSubmissionSchema = z.object({
  promptId: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().trim().max(255, 'Tiêu đề tối đa 255 ký tự').optional().nullable(),
  content: z
    .string()
    .trim()
    .min(1, 'Nội dung đoạn văn không được để trống')
    .max(5000, 'Nội dung đoạn văn tối đa 5000 ký tự'),
  targetKeywords: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  mode: z.enum(['DRAFT', 'EVALUATE']).optional().default('EVALUATE'),
  studyTimeSeconds: z.coerce.number().int().min(0).max(7200).optional().default(0)
});

const evaluateExistingSubmissionSchema = z.object({
  title: z.string().trim().max(255, 'Tiêu đề tối đa 255 ký tự').optional().nullable(),
  content: z
    .string()
    .trim()
    .min(1, 'Nội dung đoạn văn không được để trống')
    .max(5000, 'Nội dung đoạn văn tối đa 5000 ký tự')
    .optional(),
  targetKeywords: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  studyTimeSeconds: z.coerce.number().int().min(0).max(7200).optional().default(0)
});

module.exports = {
  idParamSchema,
  listWritingPromptsQuerySchema,
  createWritingPromptSchema,
  updateWritingPromptSchema,
  listWritingSubmissionsQuerySchema,
  createWritingSubmissionSchema,
  evaluateExistingSubmissionSchema
};
