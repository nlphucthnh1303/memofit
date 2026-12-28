const prisma = require("../lib/prisma");
const { sendSuccess, notFound } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");

const { STAFF_CONTENT } = require("../middleware/rbac.middleware");

exports.getCollections = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const { search, sort = "order", is_public } = req.query;
  const userId = Number(req.user?.id || req.user?.userId || 0);
  const isStaff = STAFF_CONTENT.includes(req.user?.role);

  const whereClause = {
    is_delete: "0",
    ...(!isStaff && {
      OR: [
        { is_public: true },
        { user_id: userId }
      ]
    })
  };
  if (isStaff && (is_public === "true" || is_public === "false")) {
    whereClause.is_public = is_public === "true";
  }
  if (search) {
    whereClause.title = {
      contains: search,
      mode: "insensitive"
    };
  }

  const orderBy = sort === "asc"
    ? [{ created_at: "asc" }, { id: "asc" }]
    : sort === "desc"
      ? [{ created_at: "desc" }, { id: "desc" }]
      : [{ order_index: "asc" }, { created_at: "desc" }, { id: "asc" }];

  const [rawCollections, total] = await prisma.$transaction([
    prisma.collections.findMany({
      where: whereClause,
      skip,
      take,
      include: {
        _count: {
          select: {
            vocabularies: {
              where: { is_delete: "0" }
            }
          }
        }
      },
      orderBy
    }),
    prisma.collections.count({ where: whereClause })
  ]);

  const collections = rawCollections.map(({ _count, ...col }) => ({
    ...col,
    vocabulary_count: _count?.vocabularies ?? 0
  }));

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
  const { user_id, title, description, cover_image, skill_category, cefr_level, access_tier, grammar_notes, is_system, is_public, order_index } = req.body;
  const collection = await prisma.collections.create({
    data: {
      user_id: user_id ? Number(user_id) : (req.user?.id || null),
      title,
      description: description || null,
      cover_image: cover_image || null,
      skill_category: skill_category || 'FOUNDATION',
      cefr_level: cefr_level || 'A2',
      access_tier: access_tier || 'FREE',
      grammar_notes: grammar_notes || null,
      is_system: is_system !== undefined ? Boolean(is_system) : true,
      is_public: is_public !== undefined ? Boolean(is_public) : true,
      order_index: order_index !== undefined ? Number(order_index) : 0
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
