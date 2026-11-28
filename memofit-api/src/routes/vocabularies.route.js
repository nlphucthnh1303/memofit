const express = require("express");
const router = express.Router();
const multer = require("multer");
const auth = require("../middleware/auth");
const { requireRole, STAFF_CONTENT } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  vocabIdParamSchema,
  collectionIdParamSchema,
  vocabularyIdParamSchema,
  searchVocabParamSchema,
  createVocabularySchema,
  updateVocabularySchema,
  saveVocabularySchema,
  updateSavedNoteSchema,
  personalSaveVocabularySchema,
  confirmImportSchema
} = require("../validators/content.validators");

const IMPORT_FILE_SIZE_LIMIT = 5 * 1024 * 1024;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: IMPORT_FILE_SIZE_LIMIT } });

const {
  getVocabularies,
  getVocabulary,
  createVocabulary,
  updateVocabulary,
  deleteVocabulary,
  getVocabulariesByCollectionId,
  getVocabulariesDetailByCollectionId,
  getVocabularyDetail,
  downloadImportTemplate,
  previewImportTemplate,
  confirmImportTemplate,
  getVocabulariesSearch,
  saveVocabulary,
  getSavedVocabularies,
  removeSavedVocabulary,
  updateSavedVocabularyNote,
  personalSaveVocabulary
} = require("../controllers/vocabularies.controller");

router.use(auth);

router.post("/personal-save", validate({ body: personalSaveVocabularySchema }), personalSaveVocabulary);

router.route("/saved")
  .get(getSavedVocabularies)
  .post(validate({ body: saveVocabularySchema }), saveVocabulary);

router.route("/saved/:vocabId")
  .put(validate({ params: vocabIdParamSchema, body: updateSavedNoteSchema }), updateSavedVocabularyNote)
  .delete(validate({ params: vocabIdParamSchema }), removeSavedVocabulary);

router.get("/detail/collection/:collection_id", validate({ params: collectionIdParamSchema }), getVocabulariesDetailByCollectionId);
router.get("/detail/:vocabulary_id", validate({ params: vocabularyIdParamSchema }), getVocabularyDetail);
router.get("/search/:keyword/:limit", validate({ params: searchVocabParamSchema }), getVocabulariesSearch);

router.get("/import/template", requireRole(STAFF_CONTENT), downloadImportTemplate);
router.post("/import/preview", requireRole(STAFF_CONTENT), upload.single("file"), previewImportTemplate);
router.post("/import/confirm", requireRole(STAFF_CONTENT), validate({ body: confirmImportSchema }), confirmImportTemplate);

router.get("/collection/:id", validate({ params: idParamSchema }), getVocabulariesByCollectionId);

router.route("/")
  .get(getVocabularies)
  .post(requireRole(STAFF_CONTENT), validate({ body: createVocabularySchema }), createVocabulary);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getVocabulary)
  .put(requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateVocabularySchema }), updateVocabulary)
  .delete(requireRole(STAFF_CONTENT), validate({ params: idParamSchema }), deleteVocabulary);

module.exports = router;
