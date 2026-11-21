const prisma = require("../lib/prisma");
const { sendSuccess, notFound } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");

exports.getCollections = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const { search, sort = "desc" } = req.query;

  const whereClause = { is_delete: "0" };
  if (search) {
    whereClause.title = {
      contains: search,
      mode: "insensitive"
    };
  }

  const [collections, total] = await prisma.$transaction([
    prisma.collections.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: {
        created_at: sort === "asc" ? "asc" : "desc"
      }
    }),
    prisma.collections.count({ where: whereClause })
  ]);

  return sendSuccess(res, collections, {
    meta: buildMeta(page, limit, total),
    message: "Lấy danh sách bộ sưu tập thành công"
  });
};

exports.getCollection = async (req, res) => {
  const id = Number(req.params.id);
  const collection = await prisma.collections.findFirst({
    where: { id, is_delete: "0" }
  });
  if (!collection) {
    throw notFound("Không tìm thấy bộ sưu tập");
  }
  return sendSuccess(res, collection, {
    message: "Lấy thông tin bộ sưu tập thành công"
  });
};

exports.createCollection = async (req, res) => {
  const { user_id, title, description, cover_image, is_system, is_public } = req.body;
  const collection = await prisma.collections.create({
    data: {
      user_id: user_id ? Number(user_id) : (req.user?.id || null),
      title,
      description: description || null,
      cover_image: cover_image || null,
      is_system: is_system !== undefined ? Boolean(is_system) : true,
      is_public: is_public !== undefined ? Boolean(is_public) : true
    }
  });
  return sendSuccess(res, collection, {
    status: 201,
    message: "Tạo bộ sưu tập thành công"
  });
};

exports.updateCollection = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.collections.findFirst({
    where: { id, is_delete: "0" }
  });
  if (!existing) {
    throw notFound("Không tìm thấy bộ sưu tập");
  }
  const collection = await prisma.collections.update({
    where: { id },
    data: req.body
  });
  return sendSuccess(res, collection, {
    message: "Cập nhật bộ sưu tập thành công"
  });
};

exports.deleteCollection = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.collections.findFirst({
    where: { id, is_delete: "0" }
  });
  if (!existing) {
    throw notFound("Không tìm thấy bộ sưu tập");
  }
  const collection = await prisma.collections.update({
    where: { id },
    data: { is_delete: "1" }
  });
  return sendSuccess(res, collection, {
    message: "Xóa bộ sưu tập thành công"
  });
};
