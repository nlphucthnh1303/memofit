const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { requireRole, STAFF_CONTENT } = require("../middleware/rbac.middleware");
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
  .post(requireRole(STAFF_CONTENT), validate({ body: createCollectionSchema }), createCollection);

router.route("/:id")
  .get(validate({ params: idParamSchema }), getCollection)
  .put(requireRole(STAFF_CONTENT), validate({ params: idParamSchema, body: updateCollectionSchema }), updateCollection)
  .delete(requireRole(STAFF_CONTENT), validate({ params: idParamSchema }), deleteCollection);

module.exports = router;
