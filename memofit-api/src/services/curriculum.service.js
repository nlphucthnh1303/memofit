const prisma = require('../lib/prisma');
const analyticsService = require('./analytics.service');
const { notFound } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

exports.getPaths = async (targetBand, userId = null) => {
  const where = { is_delete: '0' };
  if (targetBand) {
    where.target_band = targetBand;
  }

  const stageInclude = {
    reading_passage: true,
    writing_prompts: {
      where: { is_delete: '0' },
      select: {
        id: true,
        title: true,
        level: true,
        target_keywords: true
      }
    },
    ...(userId ? { user_path_progress: { where: { user_id: Number(userId) } } } : {})
  };

  return await prisma.learning_paths.findMany({
    where,
    include: {
      topics: {
        where: { is_delete: '0' },
        orderBy: { order_index: 'asc' },
        include: {
          stages: {
            where: { is_delete: '0' },
            orderBy: { order_index: 'asc' },
            include: stageInclude
          }
        }
      },
      stages: {
        where: { is_delete: '0' },
        orderBy: { order_index: 'asc' },
        include: stageInclude
      }
    },
    orderBy: { order_index: 'asc' }
  });
};

exports.getPathById = async (id, userId) => {
  return await prisma.learning_paths.findFirst({
    where: { id: Number(id), is_delete: '0' },
    include: {
      topics: {
        where: { is_delete: '0' },
        orderBy: { order_index: 'asc' },
        include: {
          stages: {
            where: { is_delete: '0' },
            orderBy: { order_index: 'asc' },
            include: {
              reading_passage: true
            }
          }
        }
      },
      stages: {
        where: { is_delete: '0' },
        orderBy: { order_index: 'asc' },
        include: {
          reading_passage: true,
          user_path_progress: userId ? { where: { user_id: Number(userId) } } : false
        }
      }
    }
  });
};

exports.createPath = async (data) => {
  return await prisma.learning_paths.create({
    data: {
      title: data.title,
      target_band: data.target_band,
      description: data.description || null,
      order_index: data.order_index !== undefined ? Number(data.order_index) : 0
    }
  });
};

exports.updatePath = async (id, data) => {
  const parsedId = Number(id);
  const existing = await prisma.learning_paths.findFirst({
    where: { id: parsedId, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy lộ trình học');
  }

  return await prisma.learning_paths.update({
    where: { id: parsedId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.target_band !== undefined && { target_band: data.target_band }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.order_index !== undefined && { order_index: Number(data.order_index) })
    }
  });
};

exports.deletePath = async (id) => {
  const parsedId = Number(id);
  const existing = await prisma.learning_paths.findFirst({
    where: { id: parsedId, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy lộ trình học');
  }

  return await prisma.learning_paths.update({
    where: { id: parsedId },
    data: { is_delete: '1' }
  });
};

exports.getStageById = async (id, userId) => {
  const stage = await prisma.path_stages.findFirst({
    where: { id: Number(id), is_delete: '0' },
    include: {
      path: true,
      topic: true,
      reading_passage: true,
      questions: {
        where: { is_delete: '0' }
      },
      user_path_progress: userId ? { where: { user_id: Number(userId) } } : false
    }
  });

  if (!stage || !stage.path || stage.path.is_delete !== '0') {
    return null;
  }

  return stage;
};

exports.createStage = async (data) => {
  const pathId = Number(data.path_id);
  const path = await prisma.learning_paths.findFirst({
    where: { id: pathId, is_delete: '0' }
  });
  if (!path) {
    throw notFound('Không tìm thấy lộ trình học');
  }

  if (data.passage_id) {
    const passage = await prisma.reading_passages.findFirst({
      where: { id: Number(data.passage_id), is_delete: '0' }
    });
    if (!passage) {
      throw notFound('Không tìm thấy bài đọc');
    }
  }

  if (data.collection_id) {
    const collection = await prisma.collections.findFirst({
      where: { id: Number(data.collection_id), is_delete: '0' }
    });
    if (!collection) {
      throw notFound('Không tìm thấy bộ từ vựng');
    }
  }

  if (data.video_id) {
    const video = await prisma.interactive_videos.findFirst({
      where: { id: Number(data.video_id), is_delete: '0' }
    });
    if (!video) {
      throw notFound('Không tìm thấy video');
    }
  }

  if (data.exam_id) {
    const exam = await prisma.exams.findFirst({
      where: { id: Number(data.exam_id), is_delete: '0' }
    });
    if (!exam) {
      throw notFound('Không tìm thấy bài thi');
    }
  }

  if (data.topic_id) {
    const topic = await prisma.path_topics.findFirst({
      where: { id: Number(data.topic_id), is_delete: '0' }
    });
    if (!topic) {
      throw notFound('Không tìm thấy chủ đề');
    }
  }

  return await prisma.path_stages.create({
    data: {
      path_id: pathId,
      topic_id: data.topic_id ? Number(data.topic_id) : null,
      passage_id: data.passage_id ? Number(data.passage_id) : null,
      collection_id: data.collection_id ? Number(data.collection_id) : null,
      video_id: data.video_id ? Number(data.video_id) : null,
      exam_id: data.exam_id ? Number(data.exam_id) : null,
      title: data.title,
      order_index: data.order_index !== undefined ? Number(data.order_index) : 0
    }
  });
};

exports.updateStage = async (id, data) => {
  const sid = Number(id);
  const existing = await prisma.path_stages.findFirst({
    where: { id: sid, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy ải học');
  }

  if (data.path_id) {
    const path = await prisma.learning_paths.findFirst({
      where: { id: Number(data.path_id), is_delete: '0' }
    });
    if (!path) {
      throw notFound('Không tìm thấy lộ trình học');
    }
  }

  if (data.passage_id) {
    const passage = await prisma.reading_passages.findFirst({
      where: { id: Number(data.passage_id), is_delete: '0' }
    });
    if (!passage) {
      throw notFound('Không tìm thấy bài đọc');
    }
  }

  if (data.collection_id) {
    const collection = await prisma.collections.findFirst({
      where: { id: Number(data.collection_id), is_delete: '0' }
    });
    if (!collection) {
      throw notFound('Không tìm thấy bộ từ vựng');
    }
  }

  if (data.video_id) {
    const video = await prisma.interactive_videos.findFirst({
      where: { id: Number(data.video_id), is_delete: '0' }
    });
    if (!video) {
      throw notFound('Không tìm thấy video');
    }
  }

  if (data.exam_id) {
    const exam = await prisma.exams.findFirst({
      where: { id: Number(data.exam_id), is_delete: '0' }
    });
    if (!exam) {
      throw notFound('Không tìm thấy bài thi');
    }
  }

  if (data.topic_id) {
    const topic = await prisma.path_topics.findFirst({
      where: { id: Number(data.topic_id), is_delete: '0' }
    });
    if (!topic) {
      throw notFound('Không tìm thấy chủ đề');
    }
  }

  return await prisma.path_stages.update({
    where: { id: sid },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.path_id !== undefined && { path_id: Number(data.path_id) }),
      ...(data.topic_id !== undefined && { topic_id: data.topic_id ? Number(data.topic_id) : null }),
      ...(data.passage_id !== undefined && { passage_id: data.passage_id ? Number(data.passage_id) : null }),
      ...(data.collection_id !== undefined && { collection_id: data.collection_id ? Number(data.collection_id) : null }),
      ...(data.video_id !== undefined && { video_id: data.video_id ? Number(data.video_id) : null }),
      ...(data.exam_id !== undefined && { exam_id: data.exam_id ? Number(data.exam_id) : null }),
      ...(data.order_index !== undefined && { order_index: Number(data.order_index) })
    }
  });
};

exports.deleteStage = async (id) => {
  const sid = Number(id);
  const existing = await prisma.path_stages.findFirst({
    where: { id: sid, is_delete: '0' }
  });
  if (!existing) {
    throw notFound('Không tìm thấy ải học');
  }

  return await prisma.path_stages.update({
    where: { id: sid },
    data: { is_delete: '1' }
  });
};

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
  return await prisma.reading_passages.create({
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

  return await prisma.reading_passages.update({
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

exports.startStageSession = async (stageId, userId) => {
  const sid = Number(stageId);
  const stage = await prisma.path_stages.findFirst({
    where: { id: sid, is_delete: '0' },
    include: {
      path: true,
      reading_passage: true,
      questions: {
        where: { is_delete: '0', is_approved: true }
      },
      writing_prompts: {
        where: { is_delete: '0' },
        select: {
          id: true,
          title: true,
          level: true
        }
      }
    }
  });

  if (!stage || !stage.path || stage.path.is_delete !== '0') {
    return null;
  }

  let vocabularies = [];
  if (stage.collection_id) {
    vocabularies = await prisma.vocabularies.findMany({
      where: { collection_id: stage.collection_id, is_delete: '0' },
      take: 10
    });
  }

  return {
    stage: {
      id: stage.id,
      title: stage.title,
      order_index: stage.order_index,
      collection_id: stage.collection_id
    },
    reading_passage: stage.reading_passage,
    vocabularies,
    questions: stage.questions,
    writing_prompt: stage.writing_prompts?.[0] || null
  };
};

exports.completeStageSession = async (stageId, userId, score, studyTimeSeconds = 0) => {
  const sid = Number(stageId);
  const uid = Number(userId);

  const stage = await prisma.path_stages.findFirst({
    where: { id: sid, is_delete: '0' },
    include: { path: true }
  });

  if (!stage || !stage.path || stage.path.is_delete !== '0') {
    throw notFound('Không tìm thấy ải học');
  }

  return await prisma.$transaction(async (tx) => {
    const completedAt = new Date();
    const progress = await tx.user_path_progress.upsert({
      where: {
        user_id_stage_id: {
          user_id: uid,
          stage_id: sid
        }
      },
      update: {
        is_completed: true,
        score,
        completed_at: completedAt
      },
      create: {
        user_id: uid,
        stage_id: sid,
        is_completed: true,
        score,
        completed_at: completedAt
      }
    });

    const activity = await analyticsService.recordDailyActivity(uid, { wordsLearned: 0, studyTimeSeconds }, tx);

    return {
      ...progress,
      currentStreak: activity.currentStreak,
      longestStreak: activity.longestStreak
    };
  });
};
