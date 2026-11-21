const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDueReviews } = require('../controllers/notifications.controller');

router.get('/due-reviews', auth, getDueReviews);

module.exports = router;
