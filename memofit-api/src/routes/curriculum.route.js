const express = require('express');
const router = express.Router();
const curriculumController = require('../controllers/curriculum.controller');
const auth = require('../middleware/auth');
const { optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_CONTENT, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createPathSchema,
  updatePathSchema,
  createStageSchema,
  updateStageSchema,
  completeStageSessionSchema,
  createReadingPassageSchema,
  updateReadingPassageSchema
} = require('../validators/admin.validators');

router.get('/paths', optionalAuth, curriculumController.getPaths);
router.get('/paths/:id', optionalAuth, validate({ params: idParamSchema }), curriculumController.getPath);
router.post('/paths', auth, requireRole(STAFF_CONTENT), validate({ body: createPathSchema }), curriculumController.createPath);
router.put('/paths/:id', auth, requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updatePathSchema }), curriculumController.updatePath);
router.delete('/paths/:id', auth, requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), curriculumController.deletePath);

router.get('/stages/:id', auth, validate({ params: idParamSchema }), curriculumController.getStage);
router.post('/stages/:id/session/start', auth, validate({ params: idParamSchema }), curriculumController.startSession);
router.post('/stages/:id/session/complete', auth, validate({ params: idParamSchema, body: completeStageSessionSchema }), curriculumController.completeSession);
router.post('/stages', auth, requireRole(STAFF_CONTENT), validate({ body: createStageSchema }), curriculumController.createStage);
router.put('/stages/:id', auth, requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateStageSchema }), curriculumController.updateStage);
router.delete('/stages/:id', auth, requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), curriculumController.deleteStage);

router.get('/reading-passages', auth, requireRole(STAFF_CONTENT), curriculumController.getReadingPassages);
router.post('/reading-passages', auth, requireRole(STAFF_CONTENT), validate({ body: createReadingPassageSchema }), curriculumController.createReadingPassage);
router.put('/reading-passages/:id', auth, requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateReadingPassageSchema }), curriculumController.updateReadingPassage);

module.exports = router;
