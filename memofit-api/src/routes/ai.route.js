const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_CONTENT, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const { analyzeErrorSchema } = require('../validators/admin.validators');

router.post('/generate-passage', auth, requireRole(STAFF_CONTENT), aiController.generatePassage);
router.post('/generate-questions', auth, requireRole(STAFF_CONTENT), aiController.generateQuestions);
router.post('/analyze-error', auth, validate({ body: analyzeErrorSchema }), aiController.analyzeError);
router.get('/prompt-templates', auth, requireRole(STAFF_CONTENT), aiController.getPromptTemplates);
router.put('/prompt-templates', auth, requireRole(STAFF_ADMIN), aiController.updatePromptTemplates);

module.exports = router;
