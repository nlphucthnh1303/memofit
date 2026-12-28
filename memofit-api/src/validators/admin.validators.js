const { z } = require('zod');
const { registerSchema } = require('./auth.validators');

const idParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, 'ID phải là số nguyên dương')
});

const configKeyParamSchema = z.object({
  configKey: z.string().trim().min(1, 'configKey không được để trống')
});

const createPathSchema = z.object({
  title: z.string().trim().min(1, 'Tiêu đề không được để trống'),
  target_band: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], {
    errorMap: () => ({ message: 'target_band phải là một trong A1, A2, B1, B2, C1, C2' })
  }),
  order_index: z.number().int().min(0, 'order_index phải lớn hơn hoặc bằng 0').default(0),
  description: z.string().optional().nullable()
});

const updatePathSchema = z.object({
  title: z.string().trim().min(1).optional(),
  target_band: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  order_index: z.number().int().min(0).optional(),
  description: z.string().optional().nullable()
});

const createStageSchema = z.object({
  path_id: z.number().int().positive('path_id phải là số nguyên dương'),
  title: z.string().trim().min(1, 'Tiêu đề không được để trống'),
  order_index: z.number().int().min(0, 'order_index phải lớn hơn hoặc bằng 0').default(0),
  topic_id: z.number().int().positive().optional().nullable(),
  passage_id: z.number().int().positive().optional().nullable(),
  collection_id: z.number().int().positive().optional().nullable(),
  video_id: z.number().int().positive().optional().nullable(),
  exam_id: z.number().int().positive().optional().nullable()
});

const updateStageSchema = z.object({
  path_id: z.number().int().positive().optional(),
  title: z.string().trim().min(1).optional(),
  order_index: z.number().int().min(0).optional(),
  topic_id: z.number().int().positive().optional().nullable(),
  passage_id: z.number().int().positive().optional().nullable(),
  collection_id: z.number().int().positive().optional().nullable(),
  video_id: z.number().int().positive().optional().nullable(),
  exam_id: z.number().int().positive().optional().nullable()
});

const completeStageSessionSchema = z.object({
  score: z.number().min(0, 'Điểm số phải từ 0 đến 100').max(100, 'Điểm số phải từ 0 đến 100'),
  studyTimeSeconds: z.number().int().min(0).optional()
});

const passageSectionSchema = z.object({
  label: z.string().trim().max(100).optional(),
  title: z.string().trim().max(255).optional(),
  content: z.string().trim().min(1)
});

const createReadingPassageSchema = z.object({
  title: z.string().trim().min(1, 'Tiêu đề không được để trống'),
  content: z.string().trim().min(1, 'Nội dung không được để trống'),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional().default('B1'),
  audio_url: z.string().optional().nullable(),
  passage_type: z.enum(['SINGLE', 'DOUBLE', 'TRIPLE']).optional().default('SINGLE'),
  sections: z.array(passageSectionSchema).optional().nullable(),
  is_ai_generated: z.boolean().optional(),
  is_approved: z.boolean().optional()
});

const updateReadingPassageSchema = z.object({
  title: z.string().trim().min(1).optional(),
  content: z.string().trim().min(1).optional(),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  audio_url: z.string().optional().nullable(),
  passage_type: z.enum(['SINGLE', 'DOUBLE', 'TRIPLE']).optional(),
  sections: z.array(passageSectionSchema).optional().nullable(),
  is_ai_generated: z.boolean().optional(),
  is_approved: z.boolean().optional()
});

const createPlanSchema = z.object({
  plan_code: z.string().trim().min(1, 'plan_code không được để trống'),
  name: z.string().trim().min(1, 'name không được để trống'),
  duration_days: z.number().int().positive('duration_days phải là số nguyên dương'),
  billing_cycle: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'LIFETIME']).optional().default('MONTHLY'),
  price: z.number().int().min(0, 'price phải lớn hơn hoặc bằng 0'),
  discount_price: z.number().int().min(0).optional().nullable(),
  ai_daily_limit: z.number().int().min(0).optional().nullable(),
  allowed_menus: z.array(z.string().trim().min(1)).optional().nullable(),
  features: z.array(z.string()).optional(),
  is_active: z.boolean().optional(),
  description: z.string().optional().nullable()
}).refine((data) => data.discount_price === undefined || data.discount_price === null || data.discount_price <= data.price, {
  message: 'discount_price phải nhỏ hơn hoặc bằng price',
  path: ['discount_price']
});

const updatePlanSchema = z.object({
  plan_code: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).optional(),
  duration_days: z.number().int().positive().optional(),
  billing_cycle: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'LIFETIME']).optional(),
  price: z.number().int().min(0).optional(),
  discount_price: z.number().int().min(0).optional().nullable(),
  ai_daily_limit: z.number().int().min(0).optional().nullable(),
  allowed_menus: z.array(z.string().trim().min(1)).optional().nullable(),
  features: z.array(z.string()).optional(),
  is_active: z.boolean().optional(),
  description: z.string().optional().nullable()
}).refine((data) => data.price === undefined || data.discount_price === undefined || data.discount_price === null || data.discount_price <= data.price, {
  message: 'discount_price phải nhỏ hơn hoặc bằng price',
  path: ['discount_price']
});

const checkoutSchema = z.object({
  planId: z.number().int().positive('planId phải là số nguyên dương'),
  clientUrl: z.string().optional()
});

const adminActivatePlanSchema = z.object({
  userId: z.coerce.number().int().positive('userId phải là số nguyên dương'),
  planId: z.coerce.number().int().positive('planId phải là số nguyên dương'),
  durationDays: z.coerce.number().int().positive().optional()
});

const createActivationCodeSchema = z.object({
  planId: z.coerce.number().int().positive('planId phải là số nguyên dương'),
  durationDays: z.coerce.number().int().positive().optional(),
  maxUses: z.coerce.number().int().positive().optional().default(1),
  expiresAt: z.string().optional().nullable()
});

const redeemActivationCodeSchema = z.object({
  code: z.string().trim().min(3, 'Mã kích hoạt không hợp lệ').max(40)
});

const updateConfigSchema = z.object({
  config_value: z.string({ required_error: 'config_value là bắt buộc' }),
  data_type: z.enum(['STRING', 'NUMBER', 'INTEGER', 'BOOLEAN', 'JSON']).optional(),
  description: z.string().optional().nullable(),
  is_public: z.boolean().optional()
});

const createIntegrationSchema = z.object({
  service_code: z.string().trim().min(1, 'service_code không được để trống'),
  service_name: z.string().trim().min(1, 'service_name không được để trống'),
  config_key: z.string().trim().regex(/^[A-Za-z0-9_]+$/, 'config_key chỉ gồm chữ, số và dấu gạch dưới'),
  config_value: z.string().optional().default(''),
  is_secret: z.boolean().optional().default(false),
  is_enabled: z.boolean().optional().default(true),
  description: z.string().optional().nullable()
});

const updateIntegrationSchema = z.object({
  service_code: z.string().trim().min(1).optional(),
  service_name: z.string().trim().min(1).optional(),
  config_value: z.string().optional(),
  is_secret: z.boolean().optional(),
  is_enabled: z.boolean().optional(),
  clear_secret: z.boolean().optional(),
  description: z.string().optional().nullable()
});

const createRoleSchema = z.object({
  role_code: z.string().trim().min(1, 'role_code không được để trống'),
  name: z.string().trim().min(1, 'name không được để trống'),
  description: z.string().optional().nullable(),
  is_system: z.boolean().optional()
});

const updateRoleSchema = z.object({
  name: z.string().trim().min(1, 'name không được để trống').optional(),
  description: z.string().optional().nullable()
});

const updateRolePermissionsSchema = z.object({
  permissions: z.array(
    z.object({
      module: z.string().trim().min(1, 'module không được để trống'),
      action: z.string().trim().min(1, 'action không được để trống')
    })
  )
});

const createUserSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  username: z.string().trim().min(1, 'username không được để trống'),
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
  role: z.enum(['USER', 'PRO_USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']).optional(),
  role_id: z.number().int().positive().nullable().optional(),
  status: z.enum(['ACTIVE', 'BANNED', 'PENDING_VERIFICATION']).optional(),
  phone_number: z.string().optional().nullable(),
  avatar_url: z.string().optional().nullable()
}).refine((data) => !('password_hash' in data), {
  message: 'Không thể truyền password_hash',
  path: ['password_hash']
});

const updateUserSchema = z.object({
  email: z.string().email('Email không hợp lệ').optional(),
  username: z.string().trim().min(1).optional(),
  role: z.enum(['USER', 'PRO_USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']).optional(),
  role_id: z.number().int().positive().nullable().optional(),
  status: z.enum(['ACTIVE', 'BANNED', 'PENDING_VERIFICATION']).optional(),
  phone_number: z.string().optional().nullable(),
  avatar_url: z.string().optional().nullable(),
  current_streak: z.number().int().min(0).optional(),
  longest_streak: z.number().int().min(0).optional()
}).refine((data) => !('password_hash' in data), {
  message: 'Không thể truyền password_hash',
  path: ['password_hash']
});

const updateStudyGoalsSchema = z.object({
  dailyTargetMinutes: z.number().int().min(5, 'dailyTargetMinutes phải từ 5 đến 240').max(240, 'dailyTargetMinutes phải từ 5 đến 240').optional(),
  dailyWordsTarget: z.number().int().min(1, 'dailyWordsTarget phải từ 1 đến 200').max(200, 'dailyWordsTarget phải từ 1 đến 200').optional(),
  targetBand: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], {
    errorMap: () => ({ message: 'targetBand phải là một trong A1, A2, B1, B2, C1, C2' })
  }).optional(),
  skillTrack: z.enum(['TWO_SKILLS', 'FOUR_SKILLS'], {
    errorMap: () => ({ message: 'skillTrack phải là TWO_SKILLS hoặc FOUR_SKILLS' })
  }).optional()
}).refine((data) => data.dailyTargetMinutes !== undefined || data.dailyWordsTarget !== undefined || data.targetBand !== undefined || data.skillTrack !== undefined, {
  message: 'Cần cung cấp ít nhất một mục tiêu học tập'
});

const updateProfileSchema = z.object({
  username: z.string().trim().min(3).max(50).optional(),
  phoneNumber: z.string().max(20).nullable().optional(),
  avatarUrl: z.string().url().max(500).nullable().optional()
}).strict().refine((data) => data.username !== undefined || data.phoneNumber !== undefined || data.avatarUrl !== undefined, {
  message: 'Cần cung cấp ít nhất một trường để cập nhật'
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Mật khẩu hiện tại không được để trống'),
  newPassword: registerSchema.shape.password
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'Mật khẩu mới không được trùng với mật khẩu hiện tại',
  path: ['newPassword']
});

const createQuizSessionSchema = z.object({
  user_id: z.number().int().positive().optional(),
  mode: z.string().trim().min(1, 'mode không được để trống'),
  started_at: z.string().or(z.date()).optional(),
  ended_at: z.string().or(z.date()).optional().nullable(),
  exam_id: z.number().int().positive().optional().nullable()
});

const updateQuizSessionSchema = z.object({
  user_id: z.number().int().positive().optional(),
  mode: z.string().trim().min(1).optional(),
  started_at: z.string().or(z.date()).optional(),
  ended_at: z.string().or(z.date()).optional().nullable(),
  exam_id: z.number().int().positive().optional().nullable()
});

const updateTimeEndQuizSessionSchema = z.object({
  ended_at: z.string().or(z.date()).optional()
});

const createQuizResultSchema = z.object({
  session_id: z.number().int().positive('session_id phải là số nguyên dương'),
  vocabulary_id: z.number().int().positive().optional().nullable(),
  question_id: z.number().int().positive().optional().nullable(),
  user_answer: z.string(),
  is_correct: z.boolean(),
  response_time_ms: z.number().int().min(0)
});

const updateQuizResultSchema = z.object({
  session_id: z.number().int().positive().optional(),
  vocabulary_id: z.number().int().positive().optional().nullable(),
  question_id: z.number().int().positive().optional().nullable(),
  user_answer: z.string().optional(),
  is_correct: z.boolean().optional(),
  response_time_ms: z.number().int().min(0).optional(),
  sm2_score: z.number().int().min(0).max(5).optional()
});

const recordReviewSchema = z.object({
  vocabulary_id: z.number().int().positive('vocabulary_id phải là số nguyên dương'),
  rating: z.number().int().min(0, 'rating phải từ 0 đến 5').max(5, 'rating phải từ 0 đến 5'),
  study_time_seconds: z.number().int().min(0).optional()
});

const createUserVocabularyProgressSchema = z.object({
  user_id: z.number().int().positive('user_id phải là số nguyên dương').optional(),
  vocabulary_id: z.number().int().positive('vocabulary_id phải là số nguyên dương'),
  repetitions: z.number().int().min(0).optional(),
  interval_days: z.number().int().min(0).optional(),
  ease_factor: z.number().min(1.3).optional(),
  next_review_date: z.string().or(z.date()).optional(),
  status: z.enum(['learning', 'mastered', 'warning', 'expired']).optional(),
  last_reviewed_at: z.string().or(z.date()).optional()
});

const updateUserVocabularyProgressSchema = z.object({
  repetitions: z.number().int().min(0).optional(),
  interval_days: z.number().int().min(0).optional(),
  ease_factor: z.number().min(1.3).optional(),
  next_review_date: z.string().or(z.date()).optional(),
  status: z.enum(['learning', 'mastered', 'warning', 'expired']).optional(),
  last_reviewed_at: z.string().or(z.date()).optional()
});

const analyzeErrorSchema = z.object({
  questionText: z.string().trim().min(1, 'questionText không được để trống'),
  userAnswer: z.string().trim().min(1, 'userAnswer không được để trống'),
  correctAnswer: z.string().trim().min(1, 'correctAnswer không được để trống'),
  passageContent: z.string().optional().nullable(),
  mode: z.enum(['SOCRATIC', 'EXPLAIN']).optional().default('SOCRATIC'),
  hintLevel: z.coerce.number().int().min(1).max(3).optional().default(1),
  questionId: z.coerce.number().int().positive().optional().nullable()
});

const recordActivitySchema = z.object({
  wordsLearned: z.number().int().min(0).optional(),
  studyTimeSeconds: z.number().int().min(0).optional()
});

module.exports = {
  idParamSchema,
  configKeyParamSchema,
  createPathSchema,
  updatePathSchema,
  createStageSchema,
  updateStageSchema,
  completeStageSessionSchema,
  createReadingPassageSchema,
  updateReadingPassageSchema,
  createPlanSchema,
  updatePlanSchema,
  checkoutSchema,
  adminActivatePlanSchema,
  createActivationCodeSchema,
  redeemActivationCodeSchema,
  updateConfigSchema,
  createIntegrationSchema,
  updateIntegrationSchema,
  createRoleSchema,
  updateRoleSchema,
  updateRolePermissionsSchema,
  createUserSchema,
  updateUserSchema,
  updateStudyGoalsSchema,
  updateProfileSchema,
  changePasswordSchema,
  createQuizSessionSchema,
  updateQuizSessionSchema,
  updateTimeEndQuizSessionSchema,
  createQuizResultSchema,
  updateQuizResultSchema,
  recordReviewSchema,
  createUserVocabularyProgressSchema,
  updateUserVocabularyProgressSchema,
  analyzeErrorSchema,
  recordActivitySchema
};
