const collectionService = require('../services/collection.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId, isStaffContent } = require('../utils/requestContext');

exports.getCollections = async (req, res) => {
  const { items, meta } = await collectionService.getCollections(
    req.query,
    resolveUserId(req),
    isStaffContent(req.user)
  );
  return sendSuccess(res, items, { meta, message: 'Lấy danh sách bộ sưu tập thành công' });
};

exports.getCollection = async (req, res) => {
  const collection = await collectionService.getCollectionById(req.params.id);
  return sendSuccess(res, collection, { message: 'Lấy thông tin bộ sưu tập thành công' });
};

exports.createCollection = async (req, res) => {
  const collection = await collectionService.createCollection(req.body, req.user?.id || null);
  return sendSuccess(res, collection, { status: 201, message: 'Tạo bộ sưu tập thành công' });
};

exports.updateCollection = async (req, res) => {
  const collection = await collectionService.updateCollection(req.params.id, req.body);
  return sendSuccess(res, collection, { message: 'Cập nhật bộ sưu tập thành công' });
};

exports.deleteCollection = async (req, res) => {
  const collection = await collectionService.deleteCollection(req.params.id);
  return sendSuccess(res, collection, { message: 'Xóa bộ sưu tập thành công' });
};
