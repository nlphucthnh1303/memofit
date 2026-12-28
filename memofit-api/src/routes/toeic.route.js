const express = require('express');
const multer = require('multer');
const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const { requireMenuAccess } = require('../services/subscriptionGuard.service');
const toeicController = require('../controllers/toeic.controller');
const {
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
} = require('../validators/toeic.validators');

router.use(auth);

router.get('/access-context', toeicController.getAccessContext);
router.get('/dashboard', toeicController.getLearnerDashboard);
router.get('/foundation', requireMenuAccess('foundation'), toeicController.getFoundationModules);
router.get('/foundation/lessons/:id', requireMenuAccess('foundation'), validate({ params: idParamSchema }), toeicController.getFoundationLessonDetail);
router.post(
  '/foundation-units',
  requirePermission('TOEIC_STUDIO', 'CREATE'),
  validate({ body: createFoundationUnitSchema }),
  toeicController.createFoundationUnit
);
router.put(
  '/foundation-units/:id',
  requirePermission('TOEIC_STUDIO', 'UPDATE'),
  validate({ params: idParamSchema, body: updateFoundationUnitSchema }),
  toeicController.updateFoundationUnit
);
router.delete(
  '/foundation-units/:id',
  requirePermission('TOEIC_STUDIO', 'DELETE'),
  validate({ params: idParamSchema }),
  toeicController.deleteFoundationUnit
);
router.post(
  '/foundation-units/:id/vocabularies',
  requirePermission('TOEIC_STUDIO', 'UPDATE'),
  validate({ params: idParamSchema, body: assignUnitVocabulariesSchema }),
  toeicController.assignUnitVocabularies
);
router.put(
  '/foundation-levels/:level',
  requirePermission('TOEIC_STUDIO', 'UPDATE'),
  validate({ params: cefrLevelParamSchema, body: updateCefrLevelSchema }),
  toeicController.updateCefrLevelMeta
);
router.post(
  '/foundation-lessons',
  requirePermission('TOEIC_STUDIO', 'CREATE'),
  validate({ body: createFoundationLessonSchema }),
  toeicController.createFoundationLesson
);
router.put(
  '/foundation-lessons/:id',
  requirePermission('TOEIC_STUDIO', 'UPDATE'),
  validate({ params: idParamSchema, body: updateFoundationLessonSchema }),
  toeicController.updateFoundationLesson
);
router.delete(
  '/foundation-lessons/:id',
  requirePermission('TOEIC_STUDIO', 'DELETE'),
  validate({ params: idParamSchema }),
  toeicController.deleteFoundationLesson
);
router.put(
  '/foundation/:id',
  requirePermission('TOEIC_STUDIO', 'UPDATE'),
  validate({ params: idParamSchema, body: updateFoundationTopicSchema }),
  toeicController.updateFoundationTopic
);

router.get(
  '/practice',
  requireMenuAccess((req) =>
    req.query?.skill === 'LISTENING'
      ? 'listening'
      : req.query?.skill === 'READING'
        ? 'reading'
        : ['listening', 'reading']
  ),
  validate({ query: listPracticeQuerySchema }),
  toeicController.listPracticeExercises
);
router.post(
  '/practice/:id/submit',
  requireMenuAccess(['listening', 'reading']),
  validate({ params: idParamSchema, body: submitPracticeSchema }),
  toeicController.submitPracticeExercise
);

router.get('/speaking-prompts', requireMenuAccess('speaking'), validate({ query: listSpeakingPromptsQuerySchema }), toeicController.listSpeakingPrompts);
router.get('/speaking-prompts/:id', requireMenuAccess('speaking'), validate({ params: idParamSchema }), toeicController.getSpeakingPromptById);
router.post(
  '/speaking-prompts',
  requirePermission('TOEIC_STUDIO', 'CREATE'),
  validate({ body: createSpeakingPromptSchema }),
  toeicController.createSpeakingPrompt
);
router.put(
  '/speaking-prompts/:id',
  requirePermission('TOEIC_STUDIO', 'UPDATE'),
  validate({ params: idParamSchema, body: updateSpeakingPromptSchema }),
  toeicController.updateSpeakingPrompt
);
router.delete(
  '/speaking-prompts/:id',
  requirePermission('TOEIC_STUDIO', 'DELETE'),
  validate({ params: idParamSchema }),
  toeicController.deleteSpeakingPrompt
);

router.get('/speaking-submissions', requireMenuAccess('speaking'), toeicController.listSpeakingSubmissions);
router.post(
  '/speaking-submissions',
  requireMenuAccess('speaking'),
  validate({ body: createSpeakingSubmissionSchema }),
  toeicController.submitSpeakingAttempt
);

router.get('/adaptive/overview', requireMenuAccess('adaptive'), toeicController.getAdaptiveOverview);
router.get('/adaptive/drills', requireMenuAccess('adaptive'), toeicController.getAdaptiveDrills);
router.post(
  '/adaptive/generate-drill',
  requireMenuAccess('adaptive'),
  validate({ body: generateAdaptiveDrillSchema }),
  toeicController.generateAdaptiveDrill
);
router.patch(
  '/adaptive/errors/:id/resolve',
  requireMenuAccess('adaptive'),
  validate({ params: idParamSchema }),
  toeicController.resolveErrorLog
);

router.get('/templates', requirePermission('TOEIC_STUDIO', 'READ'), toeicController.listReferenceTemplates);
router.post(
  '/templates/import',
  requirePermission('TOEIC_STUDIO', 'CREATE'),
  upload.single('file'),
  toeicController.importReferenceTemplates
);
router.post(
  '/templates/:id/generate-isomorphic',
  requirePermission('TOEIC_STUDIO', 'CREATE'),
  validate({ params: idParamSchema, body: generateIsomorphicSchema }),
  toeicController.generateIsomorphicDrafts
);

module.exports = router;
