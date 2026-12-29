const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

exports.getCollections = async (query = {}, userId = 0, isStaff = false) => {
  const { page, limit, skip, take } = parsePagination(query);
  const { search, sort = 'order', is_public } = query;

  const whereClause = {
    is_delete: '0',
    ...(!isStaff && {
      OR: [{ is_public: true }, { user_id: Number(userId) }]
    })
  };
  if (isStaff && (is_public === 'true' || is_public === 'false')) {
    whereClause.is_public = is_public === 'true';
  }
  if (search) {
    whereClause.title = { contains: search, mode: 'insensitive' };
  }

  const orderBy =
    sort === 'asc'
      ? [{ created_at: 'asc' }, { id: 'asc' }]
      : sort === 'desc'
        ? [{ created_at: 'desc' }, { id: 'desc' }]
        : [{ order_index: 'asc' }, { created_at: 'desc' }, { id: 'asc' }];

  const [rawCollections, total] = await prisma.$transaction([
    prisma.collections.findMany({
      where: whereClause,
      skip,
      take,
      include: {
        _count: {
          select: { vocabularies: { where: { is_delete: '0' } } }
        }
      },
      orderBy
    }),
    prisma.collections.count({ where: whereClause })
  ]);

  const items = rawCollections.map(({ _count, ...col }) => ({
    ...col,
    vocabulary_count: _count?.vocabularies ?? 0
  }));

  return { items, meta: buildMeta(page, limit, total) };
};

exports.getCollectionById = async (id) => {
  const collection = await prisma.collections.findFirst({
    where: { id: Number(id), is_delete: '0' }
  });
  if (!collection) {
    throw notFound('Không tìm thấy bộ sưu tập');
  }
  return collection;
};

exports.createCollection = async (body, requesterId = null) => {
  const {
    user_id,
    title,
    description,
    cover_image,
    skill_category,
    cefr_level,
    access_tier,
    grammar_notes,
    is_system,
    is_public,
    order_index
  } = body;

  return prisma.collections.create({
    data: {
      user_id: user_id ? Number(user_id) : requesterId,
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
};

exports.updateCollection = async (id, body) => {
  const cid = Number(id);
  const existing = await prisma.collections.findFirst({ where: { id: cid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy bộ sưu tập');
  }
  return prisma.collections.update({ where: { id: cid }, data: body });
};

exports.deleteCollection = async (id) => {
  const cid = Number(id);
  const existing = await prisma.collections.findFirst({ where: { id: cid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy bộ sưu tập');
  }
  return prisma.collections.update({ where: { id: cid }, data: { is_delete: '1' } });
};
