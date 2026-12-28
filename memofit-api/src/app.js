const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();
const swaggerSpec = require('./config/swagger');
const path = require('path');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const rawClientUrl = process.env.CLIENT_URL && process.env.CLIENT_URL.trim();
const rawAdminUrl = process.env.ADMIN_URL && process.env.ADMIN_URL.trim();

if (!rawClientUrl || !rawAdminUrl) {
  throw new Error('CORS configuration error: CLIENT_URL and ADMIN_URL environment variables must be defined');
}

const clientUrl = rawClientUrl.replace(/\/+$/, '');
const adminUrl = rawAdminUrl.replace(/\/+$/, '');
const allowedOrigins = [clientUrl, adminUrl];
const PORT = process.env.PORT || 3000;
const app = express();

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json({
  limit: '1mb',
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true }));

app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => res.send('Memofit Central REST API Gateway'));

const authRoute = require('./routes/auth.route');
const rbacRoute = require('./routes/rbac.route');
const configRoute = require('./routes/config.route');
const dashboardRoute = require('./routes/dashboard.route');
const usersRoute = require('./routes/users.route');
const collectionsRoute = require('./routes/collections.route');
const vocabulariesRoute = require('./routes/vocabularies.route');
const userVocabProgressRoute = require('./routes/user_vocabulary_progress.route');
const examsRoute = require('./routes/exams.route');
const examQuestionsRoute = require('./routes/exam_questions.route');
const questionsRoute = require('./routes/questions.route');
const quizSessionsRoute = require('./routes/quiz_sessions.route');
const quizResultsRoute = require('./routes/quiz_results.route');
const subscriptionsRoute = require('./routes/subscription.route');
const referenceDataRoute = require('./routes/referenceData.route');
const notificationsRoute = require('./routes/notifications.route');
const mediaRoute = require('./routes/media.route');
const curriculumRoute = require('./routes/curriculum.route');
const aiRoute = require('./routes/ai.route');
const analyticsRoute = require('./routes/analytics.route');
const writingPromptsRoute = require('./routes/writing-prompts.route');
const writingSubmissionsRoute = require('./routes/writing-submissions.route');
const toeicRoute = require('./routes/toeic.route');

const registerRoutes = (prefix) => {
  app.use(`${prefix}/auth`, authRoute);
  app.use(`${prefix}/rbac`, rbacRoute);
  app.use(`${prefix}/admin`, rbacRoute);
  app.use(`${prefix}/system-configurations`, configRoute);
  app.use(`${prefix}/dashboard`, dashboardRoute);
  app.use(`${prefix}/users`, usersRoute);
  app.use(`${prefix}/collections`, collectionsRoute);
  app.use(`${prefix}/vocabularies`, vocabulariesRoute);
  app.use(`${prefix}/user-vocabulary-progress`, userVocabProgressRoute);
  app.use(`${prefix}/exams`, examsRoute);
  app.use(`${prefix}/exam-questions`, examQuestionsRoute);
  app.use(`${prefix}/questions`, questionsRoute);
  app.use(`${prefix}/quiz-sessions`, quizSessionsRoute);
  app.use(`${prefix}/quiz-results`, quizResultsRoute);
  app.use(`${prefix}/subscriptions`, subscriptionsRoute);
  app.use(`${prefix}/reference-data`, referenceDataRoute);
  app.use(`${prefix}/notifications`, notificationsRoute);
  app.use(`${prefix}/media`, mediaRoute);
  app.use(`${prefix}/curriculum`, curriculumRoute);
  app.use(`${prefix}/ai`, aiRoute);
  app.use(`${prefix}/analytics`, analyticsRoute);
  app.use(`${prefix}/writing-prompts`, writingPromptsRoute);
  app.use(`${prefix}/writing-submissions`, writingSubmissionsRoute);
  app.use(`${prefix}/toeic`, toeicRoute);
};

registerRoutes('/api/v1');
registerRoutes('/api');

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const { startSubscriptionExpiryScheduler } = require('./jobs/subscriptionExpiry.job');
  startSubscriptionExpiryScheduler();
  app.listen(PORT, () => {});
}

module.exports = app;
