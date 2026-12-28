const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const { requireMenuAccess } = require('../services/subscriptionGuard.service');
const { analyzeErrorSchema } = require('../validators/admin.validators');

router.post('/generate-passage', auth, requirePermission('AI_STUDIO', 'CREATE'), aiController.generatePassage);
router.post('/generate-questions', auth, requirePermission('AI_STUDIO', 'CREATE'), aiController.generateQuestions);
router.post('/analyze-error', auth, requireMenuAccess('reading'), validate({ body: analyzeErrorSchema }), aiController.analyzeError);
router.get('/prompt-templates', auth, requirePermission('AI_PROMPTS', 'READ'), aiController.getPromptTemplates);
router.put('/prompt-templates', auth, requirePermission('AI_PROMPTS', 'UPDATE'), aiController.updatePromptTemplates);

module.exports = router;
