const { securitySchemes, schemas } = require('./components');
const authPaths = require('./auth');
const rbacPaths = require('./rbac');
const systemConfigurationsPaths = require('./system-configurations');
const usersPaths = require('./users');
const collectionsPaths = require('./collections');
const vocabulariesPaths = require('./vocabularies');
const userVocabularyProgressPaths = require('./user-vocabulary-progress');
const examsPaths = require('./exams');
const examQuestionsPaths = require('./exam-questions');
const questionsPaths = require('./questions');
const subscriptionsPaths = require('./subscriptions');
const referenceDataPaths = require('./reference-data');
const mediaPaths = require('./media');
const curriculumPaths = require('./curriculum');
const aiPaths = require('./ai');
const analyticsPaths = require('./analytics');
const writingPaths = require('./writing');
const toeicPaths = require('./toeic');

const mergePaths = (...modules) => {
  const merged = {};
  for (const mod of modules) {
    for (const [pathKey, operations] of Object.entries(mod)) {
      if (!merged[pathKey]) {
        merged[pathKey] = {};
      }
      Object.assign(merged[pathKey], operations);
    }
  }
  return merged;
};

const paths = mergePaths(
  authPaths,
  rbacPaths,
  systemConfigurationsPaths,
  usersPaths,
  collectionsPaths,
  vocabulariesPaths,
  userVocabularyProgressPaths,
  examsPaths,
  examQuestionsPaths,
  questionsPaths,
  subscriptionsPaths,
  referenceDataPaths,
  mediaPaths,
  curriculumPaths,
  aiPaths,
  analyticsPaths,
  writingPaths,
  toeicPaths
);

const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Memofit API Documentation',
    version: '1.0.0',
    description: 'Tài liệu OpenAPI 3.0 cho hệ thống REST API Memofit Central Gateway'
  },
  servers: [
    {
      url: '/api/v1',
      description: 'API Gateway v1'
    }
  ],
  tags: [
    { name: 'auth', description: 'Xác thực và phân quyền tài khoản' },
    { name: 'users', description: 'Quản lý người dùng và hồ sơ cá nhân' },
    { name: 'curriculum', description: 'Bài đọc ngữ cảnh' },
    { name: 'vocabularies', description: 'Quản lý từ vựng, sổ tay và nhập dữ liệu' },
    { name: 'collections', description: 'Bộ sưu tập từ vựng' },
    { name: 'questions', description: 'Ngân hàng câu hỏi khảo thí' },
    { name: 'exams', description: 'Bài thi và kiểm tra năng lực' },
    { name: 'exam-questions', description: 'Cấu hình câu hỏi trong đề thi' },
    { name: 'user-vocabulary-progress', description: 'Tiến độ học và ôn tập ngắt quãng (SM-2)' },
    { name: 'analytics', description: 'Thống kê hoạt động học tập, streak và báo cáo điều hành' },
    { name: 'subscriptions', description: 'Gói dịch vụ, mã kích hoạt và thanh toán Stripe' },
    { name: 'reference-data', description: 'Dữ liệu danh mục tham chiếu cho hệ thống quản trị' },
    { name: 'media', description: 'Tải lên tệp và tổng hợp giọng đọc TTS' },
    { name: 'ai', description: 'Tính năng sinh nội dung và gia sư AI' },
    { name: 'writing', description: 'Luyện viết đoạn văn và phân tích bài viết' },
    { name: 'toeic', description: 'Kiến trúc 5 trụ cột TOEIC 4 kỹ năng, Adaptive Loop & Isomorphic AI' },
    { name: 'rbac', description: 'Phân quyền vai trò quản trị và tính năng gói' },
    { name: 'system-configurations', description: 'Cấu hình hệ thống động' }
  ],
  components: {
    securitySchemes,
    schemas
  },
  paths
};

module.exports = openApiSpec;
