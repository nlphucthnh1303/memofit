const express = require("express");
const router = express.Router();
const multer = require("multer");
const auth = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac.middleware");
const { requireMenuAccess } = require("../services/subscriptionGuard.service");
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

router.post("/personal-save", requireMenuAccess("notebook"), validate({ body: personalSaveVocabularySchema }), personalSaveVocabulary);

router.route("/saved")
  .get(requireMenuAccess("notebook"), getSavedVocabularies)
  .post(requireMenuAccess("notebook"), validate({ body: saveVocabularySchema }), saveVocabulary);

router.route("/saved/:vocabId")
  .put(requireMenuAccess("notebook"), validate({ params: vocabIdParamSchema, body: updateSavedNoteSchema }), updateSavedVocabularyNote)
  .delete(requireMenuAccess("notebook"), validate({ params: vocabIdParamSchema }), removeSavedVocabulary);

router.get("/detail/collection/:collection_id", validate({ params: collectionIdParamSchema }), getVocabulariesDetailByCollectionId);
router.get("/detail/:vocabulary_id", validate({ params: vocabularyIdParamSchema }), getVocabularyDetail);
router.get("/search/:keyword/:limit", validate({ params: searchVocabParamSchema }), getVocabulariesSearch);

router.get("/import/template", requirePermission("VOCABULARY", "READ"), downloadImportTemplate);
router.post("/import/preview", requirePermission("VOCABULARY", "CREATE"), upload.single("file"), previewImportTemplate);
router.post("/import/confirm", requirePermission("VOCABULARY", "CREATE"), validate({ body: confirmImportSchema }), confirmImportTemplate);

router.get("/collection/:id", validate({ params: idParamSchema }), getVocabulariesByCollectionId);

router.route("/")
  .get(getVocabularies)
  .post(requirePermission("VOCABULARY", "CREATE"), validate({ body: createVocabularySchema }), createVocabulary);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getVocabulary)
  .put(requirePermission("VOCABULARY", "UPDATE"), validate({ params: idParamSchema, body: updateVocabularySchema }), updateVocabulary)
  .delete(requirePermission("VOCABULARY", "DELETE"), validate({ params: idParamSchema }), deleteVocabulary);

module.exports = router;
