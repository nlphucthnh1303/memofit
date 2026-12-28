const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload.middleware");
const mediaController = require("../controllers/media.controller");
const auth = require("../middleware/auth");
const { optionalAuth } = require("../middleware/auth");
const { requirePermission, requireStaff } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  createVideoSchema,
  updateVideoSchema,
  saveSubtitlesSchema,
  ttsBodySchema
} = require("../validators/content.validators");

router.post("/upload", auth, requireStaff, upload.single("image"), mediaController.handleUpload);
router.post("/tts", auth, validate({ body: ttsBodySchema }), mediaController.synthesizeSpeech);

router.get("/videos", optionalAuth, mediaController.getVideos);
router.get("/videos/:id", optionalAuth, validate({ params: idParamSchema }), mediaController.getVideo);
router.post("/videos", auth, requirePermission("MEDIA", "CREATE"), validate({ body: createVideoSchema }), mediaController.createVideo);
router.put("/videos/:id", auth, requirePermission("MEDIA", "UPDATE"), validate({ params: idParamSchema, body: updateVideoSchema }), mediaController.updateVideo);
router.delete("/videos/:id", auth, requirePermission("MEDIA", "DELETE"), validate({ params: idParamSchema }), mediaController.deleteVideo);
router.post("/videos/:id/subtitles", auth, requirePermission("MEDIA", "UPDATE"), validate({ params: idParamSchema, body: saveSubtitlesSchema }), mediaController.saveSubtitles);

module.exports = router;
