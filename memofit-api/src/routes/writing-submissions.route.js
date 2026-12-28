const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireMenuAccess } = require('../services/subscriptionGuard.service');
const writingController = require('../controllers/writing.controller');
const {
  idParamSchema,
  listWritingSubmissionsQuerySchema,
  createWritingSubmissionSchema,
  evaluateExistingSubmissionSchema
} = require('../validators/writing.validators');

router.use(auth);
router.use(requireMenuAccess('writing'));

router
  .route('/')
  .get(validate({ query: listWritingSubmissionsQuerySchema }), writingController.getSubmissions)
  .post(validate({ body: createWritingSubmissionSchema }), writingController.createSubmission);

router
  .route('/:id')
  .get(validate({ params: idParamSchema }), writingController.getSubmissionById)
  .delete(validate({ params: idParamSchema }), writingController.deleteSubmission);

router.post(
  '/:id/evaluate',
  validate({ params: idParamSchema, body: evaluateExistingSubmissionSchema }),
  writingController.evaluateSubmission
);

module.exports = router;
