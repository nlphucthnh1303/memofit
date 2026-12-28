const prisma = require("../lib/prisma");
const { sendSuccess, notFound, badRequest } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");
const { synthesizeText } = require("../services/tts.service");

exports.handleUpload = async (req, res) => {
  if (!req.file) {
    throw badRequest("Không tìm thấy file tải lên!");
  }
  const fileUrl = `${req.protocol}:\x2f\x2f${req.get("host")}/uploads/${req.file.filename}`;
  return sendSuccess(res, { url: fileUrl }, {
    message: "Upload thành công"
  });
};

exports.getVideos = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const { category, level, search } = req.query;
  const where = { is_delete: "0" };

  if (category) {
    where.category = category;
  }
  if (level) {
    where.level = level;
  }
  if (search) {
    where.title = { contains: search, mode: "insensitive" };
  }

  const [videos, total] = await prisma.$transaction([
    prisma.interactive_videos.findMany({
      where,
      skip,
      take,
      include: {
        _count: {
          select: { subtitles: true }
        }
      },
      orderBy: { created_at: "desc" }
    }),
    prisma.interactive_videos.count({ where })
  ]);

  return sendSuccess(res, videos, {
    meta: buildMeta(page, limit, total)
  });
};

exports.getVideo = async (req, res) => {
  const id = Number(req.params.id);
  const video = await prisma.interactive_videos.findFirst({
    where: { id, is_delete: "0" },
    include: {
      subtitles: {
        orderBy: { start_time: "asc" }
      }
    }
  });

  if (!video) {
    throw notFound("Không tìm thấy video bài giảng");
  }

  return sendSuccess(res, video);
};

exports.createVideo = async (req, res) => {
  const { title, video_url, duration_s, level, category, subtitles } = req.body;
  const video = await prisma.interactive_videos.create({
    data: {
      title,
      video_url,
      duration_s: duration_s !== undefined && duration_s !== null ? Number(duration_s) : null,
      level,
      category,
      subtitles: subtitles && Array.isArray(subtitles) ? {
        create: subtitles.map((s) => ({
          start_time: Number(s.start_time),
          end_time: Number(s.end_time),
          text_en: s.text_en,
          text_vi: s.text_vi || null
        }))
      } : undefined
    },
    include: { subtitles: true }
  });

  return sendSuccess(res, video, { status: 201 });
};

exports.updateVideo = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.interactive_videos.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy video bài giảng");
  }

  const { title, video_url, duration_s, level, category } = req.body;
  const video = await prisma.interactive_videos.update({
    where: { id },
    data: {
      title: title !== undefined ? title : undefined,
      video_url: video_url !== undefined ? video_url : undefined,
      duration_s: duration_s !== undefined ? (duration_s === null ? null : Number(duration_s)) : undefined,
      level: level !== undefined ? level : undefined,
      category: category !== undefined ? category : undefined
    }
  });

  return sendSuccess(res, video);
};

exports.deleteVideo = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.interactive_videos.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy video bài giảng");
  }

  await prisma.interactive_videos.update({
    where: { id },
    data: { is_delete: "1" }
  });

  return sendSuccess(res, null, {
    message: "Xoá video thành công"
  });
};

exports.saveSubtitles = async (req, res) => {
  const videoId = Number(req.params.id);
  const existing = await prisma.interactive_videos.findFirst({
    where: { id: videoId, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy video bài giảng");
  }

  const { subtitles } = req.body;

  await prisma.video_subtitles.deleteMany({
    where: { video_id: videoId }
  });

  const created = await prisma.video_subtitles.createMany({
    data: subtitles.map((s) => ({
      video_id: videoId,
      start_time: Number(s.start_time),
      end_time: Number(s.end_time),
      text_en: s.text_en,
      text_vi: s.text_vi || null
    }))
  });

  return sendSuccess(res, { count: created.count }, {
    message: `Đã lưu thành công ${created.count} phân đoạn phụ đề song ngữ`
  });
};

exports.synthesizeSpeech = async (req, res) => {
  const { text } = req.body;
  const result = await synthesizeText(text);
  return sendSuccess(res, result, {
    message: "Tạo âm thanh thành công"
  });
};
