const express = require('express');
const router = express.Router();
const curriculumController = require('../controllers/curriculum.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const {
  idParamSchema,
  createReadingPassageSchema,
  updateReadingPassageSchema
} = require('../validators/admin.validators');

router.get('/reading-passages', auth, requirePermission('AI_STUDIO', 'READ'), curriculumController.getReadingPassages);
router.post('/reading-passages', auth, requirePermission('AI_STUDIO', 'CREATE'), validate({ body: createReadingPassageSchema }), curriculumController.createReadingPassage);
router.put('/reading-passages/:id', auth, requirePermission('AI_STUDIO', 'APPROVE'), validate({ params: idParamSchema, body: updateReadingPassageSchema }), curriculumController.updateReadingPassage);
router.delete('/reading-passages/:id', auth, requirePermission('AI_STUDIO', 'APPROVE'), validate({ params: idParamSchema }), curriculumController.deleteReadingPassage);

module.exports = router;
