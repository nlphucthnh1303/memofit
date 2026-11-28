const { securitySchemes, schemas } = require('./components');
const authPaths = require('./auth');
const rbacPaths = require('./rbac');
const systemConfigurationsPaths = require('./system-configurations');
const dashboardPaths = require('./dashboard');
const usersPaths = require('./users');
const collectionsPaths = require('./collections');
const vocabulariesPaths = require('./vocabularies');
const userVocabularyProgressPaths = require('./user-vocabulary-progress');
const examsPaths = require('./exams');
const examQuestionsPaths = require('./exam-questions');
const questionsPaths = require('./questions');
const quizSessionsPaths = require('./quiz-sessions');
const quizResultsPaths = require('./quiz-results');
const subscriptionsPaths = require('./subscriptions');
const notificationsPaths = require('./notifications');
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
  dashboardPaths,
  usersPaths,
  collectionsPaths,
  vocabulariesPaths,
  userVocabularyProgressPaths,
  examsPaths,
  examQuestionsPaths,
  questionsPaths,
  quizSessionsPaths,
  quizResultsPaths,
  subscriptionsPaths,
  notificationsPaths,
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
    { name: 'curriculum', description: 'Lộ trình học tập, chặng học và bài đọc' },
    { name: 'vocabularies', description: 'Quản lý từ vựng và nhập dữ liệu' },
    { name: 'collections', description: 'Bộ sưu tập từ vựng' },
    { name: 'questions', description: 'Ngân hàng câu hỏi khảo thí' },
    { name: 'exams', description: 'Bài thi và kiểm tra năng lực' },
    { name: 'exam-questions', description: 'Cấu hình câu hỏi trong đề thi' },
    { name: 'quiz-sessions', description: 'Phiên làm bài trắc nghiệm' },
    { name: 'quiz-results', description: 'Kết quả và lịch sử làm bài' },
    { name: 'user-vocabulary-progress', description: 'Tiến độ học và ôn tập ngắt quãng (SM-2)' },
    { name: 'analytics', description: 'Thống kê hoạt động học tập, streak và heatmap' },
    { name: 'subscriptions', description: 'Gói dịch vụ và thanh toán PayOS' },
    { name: 'media', description: 'Quản lý video, phụ đề và tải lên tệp' },
    { name: 'ai', description: 'Tính năng sinh nội dung tự động bằng AI' },
    { name: 'writing', description: 'Luyện viết đoạn văn và phân tích bài viết' },
    { name: 'toeic', description: 'Kiến trúc 5 trụ cột TOEIC 4 kỹ năng, Adaptive Loop & Isomorphic AI' },
    { name: 'rbac', description: 'Phân quyền vai trò quản trị hệ thống' },
    { name: 'system-configurations', description: 'Cấu hình hệ thống động' },
    { name: 'notifications', description: 'Thông báo và nhắc nhở học tập' },
    { name: 'dashboard', description: 'Tổng quan bảng điều khiển quản trị' }
  ],
  components: {
    securitySchemes,
    schemas
  },
  paths
};

module.exports = openApiSpec;
