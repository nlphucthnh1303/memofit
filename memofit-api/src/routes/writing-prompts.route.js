const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requirePermission } = require('../middleware/rbac.middleware');
const { requireMenuAccess } = require('../services/subscriptionGuard.service');
const writingController = require('../controllers/writing.controller');
const {
  idParamSchema,
  listWritingPromptsQuerySchema,
  createWritingPromptSchema,
  updateWritingPromptSchema
} = require('../validators/writing.validators');

router.use(auth);

router.get('/', requireMenuAccess('writing'), validate({ query: listWritingPromptsQuerySchema }), writingController.getPrompts);
router.get('/:id', requireMenuAccess('writing'), validate({ params: idParamSchema }), writingController.getPromptById);
router.post('/', requirePermission('TOEIC_STUDIO', 'CREATE'), validate({ body: createWritingPromptSchema }), writingController.createPrompt);
router.put('/:id', requirePermission('TOEIC_STUDIO', 'UPDATE'), validate({ params: idParamSchema, body: updateWritingPromptSchema }), writingController.updatePrompt);
router.delete('/:id', requirePermission('TOEIC_STUDIO', 'DELETE'), validate({ params: idParamSchema }), writingController.deletePrompt);

module.exports = router;
