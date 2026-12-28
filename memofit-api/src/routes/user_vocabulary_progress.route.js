const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { requireMenuAccess } = require('../services/subscriptionGuard.service');
const {
  idParamSchema,
  recordReviewSchema,
  createUserVocabularyProgressSchema,
  updateUserVocabularyProgressSchema
} = require('../validators/admin.validators');
const {
  getDueReviews,
  recordReview,
  getUserVocabularyProgress,
  createUserVocabularyProgress,
  updateUserVocabularyProgress,
  deleteUserVocabularyProgress
} = require('../controllers/user_vocabulary_progress.controller');

router.use(auth);

router.get('/due', requireMenuAccess('srs'), getDueReviews);
router.post('/review', requireMenuAccess('srs'), validate({ body: recordReviewSchema }), recordReview);

router.post('/', validate({ body: createUserVocabularyProgressSchema }), createUserVocabularyProgress);

router.route('/:id')
  .get(validate({ params: idParamSchema }), getUserVocabularyProgress)
  .put(validate({ params: idParamSchema, body: updateUserVocabularyProgressSchema }), updateUserVocabularyProgress)
  .delete(validate({ params: idParamSchema }), deleteUserVocabularyProgress);

module.exports = router;
