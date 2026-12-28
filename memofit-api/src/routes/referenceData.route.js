const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getReferenceData } = require('../controllers/referenceData.controller');

router.get('/:name', auth, getReferenceData);

module.exports = router;
