const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload.middleware');
const mediaController = require('../controllers/media.controller');
const auth = require('../middleware/auth');
const { requireStaff } = require('../middleware/rbac.middleware');
const validate = require('../middleware/validate');
const { ttsBodySchema } = require('../validators/content.validators');

router.post('/upload', auth, requireStaff, upload.single('image'), mediaController.handleUpload);
router.post('/tts', auth, validate({ body: ttsBodySchema }), mediaController.synthesizeSpeech);

module.exports = router;
