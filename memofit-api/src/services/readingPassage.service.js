const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

exports.getReadingPassages = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const where = { is_delete: '0' };
  if (query.is_approved === 'true' || query.is_approved === 'false') {
    where.is_approved = query.is_approved === 'true';
  } else if (query.includeUnapproved !== 'true') {
    where.is_approved = true;
  }
  const [total, passages] = await Promise.all([
    prisma.reading_passages.count({ where }),
    prisma.reading_passages.findMany({
      where,
      skip,
      take,
      orderBy: { id: 'desc' }
    })
  ]);
  return {
    passages,
    meta: buildMeta(page, limit, total)
  };
};

exports.createReadingPassage = async (data) => {
  const isAiGenerated = Boolean(data.is_ai_generated);
  const isApproved = data.is_approved !== undefined ? Boolean(data.is_approved) : !isAiGenerated;
  return prisma.reading_passages.create({
    data: {
      title: data.title,
      content: data.content,
      level: data.level || 'B1',
      audio_url: data.audio_url || null,
      passage_type: data.passage_type || 'SINGLE',
      sections: data.sections ?? null,
      is_ai_generated: isAiGenerated,
      is_approved: isApproved
    }
  });
};

exports.updateReadingPassage = async (id, data) => {
  const pid = Number(id);
  const existing = await prisma.reading_passages.findFirst({
    where: { id: pid, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy bài đọc');
  }

  return prisma.reading_passages.update({
    where: { id: pid },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.level !== undefined && { level: data.level }),
      ...(data.audio_url !== undefined && { audio_url: data.audio_url }),
      ...(data.passage_type !== undefined && { passage_type: data.passage_type }),
      ...(data.sections !== undefined && { sections: data.sections }),
      ...(data.is_ai_generated !== undefined && { is_ai_generated: Boolean(data.is_ai_generated) }),
      ...(data.is_approved !== undefined && { is_approved: Boolean(data.is_approved) })
    }
  });
};
