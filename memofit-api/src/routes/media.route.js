const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload.middleware");
const mediaController = require("../controllers/media.controller");
const auth = require("../middleware/auth");
const { optionalAuth } = require("../middleware/auth");
const { requireRole, STAFF_CONTENT, STAFF_ADMIN } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  createVideoSchema,
  updateVideoSchema,
  saveSubtitlesSchema
} = require("../validators/content.validators");

router.post("/upload", auth, requireRole(STAFF_CONTENT), upload.single("image"), mediaController.handleUpload);

router.get("/videos", optionalAuth, mediaController.getVideos);
router.get("/videos/:id", optionalAuth, validate({ params: idParamSchema }), mediaController.getVideo);
router.post("/videos", auth, requireRole(STAFF_CONTENT), validate({ body: createVideoSchema }), mediaController.createVideo);
router.put("/videos/:id", auth, requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateVideoSchema }), mediaController.updateVideo);
router.delete("/videos/:id", auth, requireRole(STAFF_ADMIN), validate({ params: idParamSchema }), mediaController.deleteVideo);
router.post("/videos/:id/subtitles", auth, requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: saveSubtitlesSchema }), mediaController.saveSubtitles);

module.exports = router;
