const prisma = require('../lib/prisma');
const { notFound, badRequest } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

const validateMultipleChoice = (questionType, options, correctAnswer) => {
  if (questionType !== 'MULTIPLE_CHOICE') return;

  if (
    !Array.isArray(options) ||
    options.length < 2 ||
    options.length > 6 ||
    !options.every((opt) => typeof opt === 'string' && opt.trim().length > 0)
  ) {
    throw badRequest('options phải là mảng từ 2 đến 6 chuỗi không rỗng cho câu hỏi trắc nghiệm', [
      { path: 'options', message: 'options phải là mảng từ 2 đến 6 chuỗi không rỗng cho câu hỏi trắc nghiệm' }
    ]);
  }
  if (typeof correctAnswer !== 'string' || !options.includes(correctAnswer)) {
    throw badRequest('options phải chứa correct_answer', [
      { path: 'correct_answer', message: 'options phải chứa correct_answer' }
    ]);
  }
};

exports.getQuestions = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const {
    is_approved,
    moderation_status,
    is_ai_generated,
    stage_id,
    skill,
    toeic_part,
    is_reference,
    access_tier,
    cefr_level,
    toeic_band,
    search
  } = query;

  const where = { is_delete: '0' };
  if (is_approved !== undefined) where.is_approved = is_approved === 'true';
  if (moderation_status) where.moderation_status = moderation_status;
  if (is_ai_generated !== undefined) where.is_ai_generated = is_ai_generated === 'true';
  if (is_reference !== undefined) where.is_reference = is_reference === 'true';
  if (stage_id) where.stage_id = Number(stage_id);
  if (skill) where.skill = skill;
  if (toeic_part) where.toeic_part = toeic_part;
  if (access_tier) where.access_tier = access_tier;
  if (cefr_level) where.cefr_level = cefr_level;
  if (toeic_band) where.toeic_band = toeic_band;

  if (search && String(search).trim()) {
    const keyword = String(search).trim();
    where.OR = [
      { question_text: { contains: keyword, mode: 'insensitive' } },
      { explanation: { contains: keyword, mode: 'insensitive' } },
      { transcript: { contains: keyword, mode: 'insensitive' } },
      { grammar_point: { contains: keyword, mode: 'insensitive' } }
    ];
  }

  const [questions, total] = await prisma.$transaction([
    prisma.questions.findMany({
      where,
      skip,
      take,
      include: {
        vocabularies: true,
        stage: true,
        collection: { select: { id: true, title: true } },
        passage: { select: { id: true, title: true, content: true, level: true } },
        template: { select: { id: true, question_text: true, options: true, correct_answer: true } }
      },
      orderBy: { id: 'desc' }
    }),
    prisma.questions.count({ where })
  ]);

  return { questions, meta: buildMeta(page, limit, total) };
};

exports.getQuestionById = async (id) => {
  const question = await prisma.questions.findFirst({
    where: { id: Number(id), is_delete: '0' },
    include: { vocabularies: true, stage: true, passage: true }
  });

  if (!question) {
    throw notFound('Không tìm thấy câu hỏi');
  }

  return question;
};

exports.createQuestion = async (body, isStaff = false) => {
  const isApproved = isStaff && body.is_approved === true;
  const {
    vocabulary_id,
    stage_id,
    passage_id,
    collection_id,
    step_number,
    skill,
    toeic_part,
    cefr_level,
    grammar_point,
    vocabulary_tags,
    audio_url,
    image_url,
    transcript,
    metadata,
    is_reference,
    template_id,
    access_tier,
    question_type,
    question_text,
    correct_answer,
    wrong_answers,
    options,
    explanation,
    is_ai_generated,
    toeic_band
  } = body;

  return prisma.questions.create({
    data: {
      vocabulary_id: vocabulary_id ? Number(vocabulary_id) : null,
      stage_id: stage_id ? Number(stage_id) : null,
      passage_id: passage_id ? Number(passage_id) : null,
      collection_id: collection_id ? Number(collection_id) : null,
      step_number: step_number ? Number(step_number) : 1,
      skill: skill || 'READING',
      toeic_part: toeic_part || null,
      cefr_level: cefr_level || 'B1',
      toeic_band: toeic_band || null,
      grammar_point: grammar_point || null,
      vocabulary_tags: vocabulary_tags || null,
      audio_url: audio_url || null,
      image_url: image_url || null,
      transcript: transcript || null,
      metadata: metadata || null,
      is_reference: isStaff && Boolean(is_reference),
      template_id: template_id ? Number(template_id) : null,
      access_tier: access_tier || 'FREE',
      question_type,
      question_text,
      correct_answer,
      wrong_answers: wrong_answers || null,
      options: options || null,
      explanation: explanation || null,
      is_ai_generated: Boolean(is_ai_generated),
      is_approved: isApproved,
      moderation_status: isApproved ? 'APPROVED' : 'PENDING'
    }
  });
};

exports.createMultipleQuestions = async (questions, isStaff = false) => {
  const formattedQuestions = questions.map((q) => ({
    vocabulary_id: q.vocabulary_id ? Number(q.vocabulary_id) : null,
    stage_id: q.stage_id ? Number(q.stage_id) : null,
    passage_id: q.passage_id ? Number(q.passage_id) : null,
    step_number: q.step_number ? Number(q.step_number) : 1,
    question_type: q.question_type,
    question_text: q.question_text,
    correct_answer: q.correct_answer,
    wrong_answers: q.wrong_answers || null,
    options: q.options || null,
    explanation: q.explanation || null,
    is_ai_generated: Boolean(q.is_ai_generated),
    is_approved: isStaff && q.is_approved === true
  }));

  return prisma.questions.createManyAndReturn({
    data: formattedQuestions,
    skipDuplicates: true
  });
};

exports.updateQuestion = async (id, body, isStaff = false) => {
  const qid = Number(id);
  const existing = await prisma.questions.findFirst({ where: { id: qid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy câu hỏi');
  }

  const {
    vocabulary_id,
    stage_id,
    passage_id,
    collection_id,
    step_number,
    skill,
    toeic_part,
    cefr_level,
    grammar_point,
    vocabulary_tags,
    audio_url,
    image_url,
    transcript,
    metadata,
    is_reference,
    access_tier,
    question_type,
    question_text,
    correct_answer,
    wrong_answers,
    options,
    explanation,
    is_ai_generated,
    is_approved,
    toeic_band
  } = body;

  const mergedType = question_type !== undefined ? question_type : existing.question_type;
  const mergedOptions = options !== undefined ? options : existing.options;
  const mergedCorrectAnswer = correct_answer !== undefined ? correct_answer : existing.correct_answer;
  validateMultipleChoice(mergedType, mergedOptions, mergedCorrectAnswer);

  return prisma.questions.update({
    where: { id: qid },
    data: {
      vocabulary_id: vocabulary_id !== undefined ? (vocabulary_id ? Number(vocabulary_id) : null) : undefined,
      stage_id: stage_id !== undefined ? (stage_id ? Number(stage_id) : null) : undefined,
      passage_id: passage_id !== undefined ? (passage_id ? Number(passage_id) : null) : undefined,
      collection_id: collection_id !== undefined ? (collection_id ? Number(collection_id) : null) : undefined,
      step_number: step_number !== undefined ? Number(step_number) : undefined,
      skill: skill !== undefined ? skill : undefined,
      toeic_part: toeic_part !== undefined ? toeic_part : undefined,
      cefr_level: cefr_level !== undefined ? cefr_level : undefined,
      toeic_band: toeic_band !== undefined ? toeic_band : undefined,
      grammar_point: grammar_point !== undefined ? grammar_point : undefined,
      vocabulary_tags: vocabulary_tags !== undefined ? vocabulary_tags : undefined,
      audio_url: audio_url !== undefined ? audio_url : undefined,
      image_url: image_url !== undefined ? image_url : undefined,
      transcript: transcript !== undefined ? transcript : undefined,
      metadata: metadata !== undefined ? metadata : undefined,
      is_reference: is_reference !== undefined && isStaff ? Boolean(is_reference) : undefined,
      access_tier: access_tier !== undefined ? access_tier : undefined,
      question_type: question_type !== undefined ? question_type : undefined,
      question_text: question_text !== undefined ? question_text : undefined,
      correct_answer: correct_answer !== undefined ? correct_answer : undefined,
      wrong_answers: wrong_answers !== undefined ? wrong_answers : undefined,
      options: options !== undefined ? options : undefined,
      explanation: explanation !== undefined ? explanation : undefined,
      is_ai_generated: is_ai_generated !== undefined ? Boolean(is_ai_generated) : undefined,
      is_approved: is_approved !== undefined && isStaff ? Boolean(is_approved) : undefined,
      moderation_status:
        is_approved !== undefined && isStaff ? (Boolean(is_approved) ? 'APPROVED' : 'PENDING') : undefined
    }
  });
};

exports.deleteQuestion = async (id) => {
  const qid = Number(id);
  const existing = await prisma.questions.findFirst({ where: { id: qid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy câu hỏi');
  }

  return prisma.questions.update({ where: { id: qid }, data: { is_delete: '1' } });
};

exports.moderateQuestion = async (id, body) => {
  const qid = Number(id);
  const existing = await prisma.questions.findFirst({ where: { id: qid, is_delete: '0' } });
  if (!existing) {
    throw notFound('Không tìm thấy câu hỏi');
  }

  const {
    is_approved,
    moderation_status,
    rejection_reason,
    access_tier,
    toeic_band,
    explanation,
    question_text,
    correct_answer,
    wrong_answers
  } = body;
  const mergedCorrectAnswer = correct_answer !== undefined ? correct_answer : existing.correct_answer;
  validateMultipleChoice(existing.question_type, existing.options, mergedCorrectAnswer);

  let nextApproved = existing.is_approved;
  let nextStatus = existing.moderation_status || (existing.is_approved ? 'APPROVED' : 'PENDING');
  let nextReason = rejection_reason !== undefined ? rejection_reason : existing.rejection_reason;

  if (moderation_status === 'REJECTED') {
    nextApproved = false;
    nextStatus = 'REJECTED';
  } else if (moderation_status === 'APPROVED' || is_approved === true) {
    nextApproved = true;
    nextStatus = 'APPROVED';
    nextReason = null;
  } else if (moderation_status === 'PENDING' || is_approved === false) {
    nextApproved = false;
    nextStatus = 'PENDING';
  }

  return prisma.questions.update({
    where: { id: qid },
    data: {
      is_approved: nextApproved,
      moderation_status: nextStatus,
      rejection_reason: nextReason,
      ...(access_tier !== undefined && { access_tier }),
      ...(toeic_band !== undefined && { toeic_band }),
      ...(explanation !== undefined && { explanation }),
      question_text: question_text !== undefined ? question_text : undefined,
      correct_answer: correct_answer !== undefined ? correct_answer : undefined,
      wrong_answers: wrong_answers !== undefined ? wrong_answers : undefined
    }
  });
};
