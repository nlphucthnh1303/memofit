const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireRole, STAFF_CONTENT, STAFF_ADMIN } = require('../middleware/rbac.middleware');
const writingController = require('../controllers/writing.controller');
const {
  idParamSchema,
  listWritingPromptsQuerySchema,
  createWritingPromptSchema,
  updateWritingPromptSchema
} = require('../validators/writing.validators');

router.use(auth);

router.get('/', validate({ query: listWritingPromptsQuerySchema }), writingController.getPrompts);
router.get('/:id', validate({ params: idParamSchema }), writingController.getPromptById);
router.post('/', requireRole(STAFF_CONTENT), validate({ body: createWritingPromptSchema }), writingController.createPrompt);
router.put('/:id', requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateWritingPromptSchema }), writingController.updatePrompt);
router.delete('/:id', requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), writingController.deletePrompt);

module.exports = router;
