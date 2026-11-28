const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_CONTENT, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const toeicController = require('../controllers/toeic.controller');
const {
  idParamSchema,
  listPracticeQuerySchema,
  submitPracticeSchema,
  createFoundationUnitSchema,
  updateFoundationUnitSchema,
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
router.get('/foundation', toeicController.getFoundationModules);
router.get('/foundation/lessons/:id', validate({ params: idParamSchema }), toeicController.getFoundationLessonDetail);
router.post(
  '/foundation-units',
  requireRole(STAFF_CONTENT),
  validate({ body: createFoundationUnitSchema }),
  toeicController.createFoundationUnit
);
router.put(
  '/foundation-units/:id',
  requireRole(STAFF_CONTENT),
  validate({ params: idParamSchema, body: updateFoundationUnitSchema }),
  toeicController.updateFoundationUnit
);
router.delete(
  '/foundation-units/:id',
  requireRole(STAFF_ADMIN),
  validate({ params: idParamSchema }),
  toeicController.deleteFoundationUnit
);
router.post(
  '/foundation-lessons',
  requireRole(STAFF_CONTENT),
  validate({ body: createFoundationLessonSchema }),
  toeicController.createFoundationLesson
);
router.put(
  '/foundation-lessons/:id',
  requireRole(STAFF_CONTENT),
  validate({ params: idParamSchema, body: updateFoundationLessonSchema }),
  toeicController.updateFoundationLesson
);
router.delete(
  '/foundation-lessons/:id',
  requireRole(STAFF_ADMIN),
  validate({ params: idParamSchema }),
  toeicController.deleteFoundationLesson
);
router.put(
  '/foundation/:id',
  requireRole(STAFF_CONTENT),
  validate({ params: idParamSchema, body: updateFoundationTopicSchema }),
  toeicController.updateFoundationTopic
);

router.get('/practice', validate({ query: listPracticeQuerySchema }), toeicController.listPracticeExercises);
router.post(
  '/practice/:id/submit',
  validate({ params: idParamSchema, body: submitPracticeSchema }),
  toeicController.submitPracticeExercise
);

router.get('/speaking-prompts', validate({ query: listSpeakingPromptsQuerySchema }), toeicController.listSpeakingPrompts);
router.get('/speaking-prompts/:id', validate({ params: idParamSchema }), toeicController.getSpeakingPromptById);
router.post(
  '/speaking-prompts',
  requireRole(STAFF_CONTENT),
  validate({ body: createSpeakingPromptSchema }),
  toeicController.createSpeakingPrompt
);
router.put(
  '/speaking-prompts/:id',
  requireRole(STAFF_CONTENT),
  validate({ params: idParamSchema, body: updateSpeakingPromptSchema }),
  toeicController.updateSpeakingPrompt
);
router.delete(
  '/speaking-prompts/:id',
  requireRole(STAFF_ADMIN),
  validate({ params: idParamSchema }),
  toeicController.deleteSpeakingPrompt
);

router.get('/speaking-submissions', toeicController.listSpeakingSubmissions);
router.post(
  '/speaking-submissions',
  validate({ body: createSpeakingSubmissionSchema }),
  toeicController.submitSpeakingAttempt
);

router.get('/adaptive/overview', toeicController.getAdaptiveOverview);
router.get('/adaptive/drills', toeicController.getAdaptiveDrills);
router.post(
  '/adaptive/generate-drill',
  validate({ body: generateAdaptiveDrillSchema }),
  toeicController.generateAdaptiveDrill
);
router.patch(
  '/adaptive/errors/:id/resolve',
  validate({ params: idParamSchema }),
  toeicController.resolveErrorLog
);

router.get('/templates', requireRole(STAFF_CONTENT), toeicController.listReferenceTemplates);
router.post(
  '/templates/:id/generate-isomorphic',
  requireRole(STAFF_CONTENT),
  validate({ params: idParamSchema, body: generateIsomorphicSchema }),
  toeicController.generateIsomorphicDrafts
);

module.exports = router;
