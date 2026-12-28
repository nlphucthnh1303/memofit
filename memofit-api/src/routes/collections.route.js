const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac.middleware");
const validate = require("../middleware/validate");
const {
  idParamSchema,
  createCollectionSchema,
  updateCollectionSchema
} = require("../validators/content.validators");
const {
  getCollections,
  getCollection,
  createCollection,
  updateCollection,
  deleteCollection
} = require("../controllers/collections.controller");

router.use(auth);

router.route("/")
  .get(getCollections)
  .post(requirePermission("VOCABULARY", "CREATE"), validate({ body: createCollectionSchema }), createCollection);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getCollection)
  .put(requirePermission("VOCABULARY", "UPDATE"), validate({ params: idParamSchema, body: updateCollectionSchema }), updateCollection)
  .delete(requirePermission("VOCABULARY", "DELETE"), validate({ params: idParamSchema }), deleteCollection);

module.exports = router;
