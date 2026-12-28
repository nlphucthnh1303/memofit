const prisma = require("../lib/prisma");
const questionService = require("../services/question.service");
const { sendSuccess, notFound, badRequest } = require("../utils/apiResponse");
const { parsePagination, buildMeta } = require("../utils/pagination");
const { STAFF_CONTENT } = require("../middleware/rbac.middleware");

const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const validateMultipleChoice = (questionType, options, correctAnswer) => {
  if (questionType === "MULTIPLE_CHOICE") {
    if (
      !Array.isArray(options) ||
      options.length < 2 ||
      options.length > 6 ||
      !options.every((opt) => typeof opt === "string" && opt.trim().length > 0)
    ) {
      throw badRequest("options phải là mảng từ 2 đến 6 chuỗi không rỗng cho câu hỏi trắc nghiệm", [
        { path: "options", message: "options phải là mảng từ 2 đến 6 chuỗi không rỗng cho câu hỏi trắc nghiệm" }
      ]);
    }
    if (typeof correctAnswer !== "string" || !options.includes(correctAnswer)) {
      throw badRequest("options phải chứa correct_answer", [
        { path: "correct_answer", message: "options phải chứa correct_answer" }
      ]);
    }
  }
};

exports.getQuestions = async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const { is_approved, moderation_status, is_ai_generated, stage_id, skill, toeic_part, is_reference, access_tier, cefr_level, toeic_band, search } = req.query;
  const where = { is_delete: "0" };

  if (is_approved !== undefined) {
    where.is_approved = is_approved === "true";
  }
  if (moderation_status) {
    where.moderation_status = moderation_status;
  }
  if (is_ai_generated !== undefined) {
    where.is_ai_generated = is_ai_generated === "true";
  }
  if (is_reference !== undefined) {
    where.is_reference = is_reference === "true";
  }
  if (stage_id) {
    where.stage_id = Number(stage_id);
  }
  if (skill) {
    where.skill = skill;
  }
  if (toeic_part) {
    where.toeic_part = toeic_part;
  }
  if (access_tier) {
    where.access_tier = access_tier;
  }
  if (cefr_level) {
    where.cefr_level = cefr_level;
  }
  if (toeic_band) {
    where.toeic_band = toeic_band;
  }
  if (search && String(search).trim()) {
    const keyword = String(search).trim();
    where.OR = [
      { question_text: { contains: keyword, mode: "insensitive" } },
      { explanation: { contains: keyword, mode: "insensitive" } },
      { transcript: { contains: keyword, mode: "insensitive" } },
      { grammar_point: { contains: keyword, mode: "insensitive" } }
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
      orderBy: { id: "desc" }
    }),
    prisma.questions.count({ where })
  ]);

  return sendSuccess(res, questions, {
    meta: buildMeta(page, limit, total),
    message: "Lấy danh sách câu hỏi thành công"
  });
};

exports.getQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const question = await prisma.questions.findFirst({
    where: { id, is_delete: "0" },
    include: {
      vocabularies: true,
      stage: true,
      passage: true
    }
  });

  if (!question) {
    throw notFound("Không tìm thấy câu hỏi");
  }

  return sendSuccess(res, question, {
    message: "Lấy thông tin câu hỏi thành công"
  });
};

exports.createQuestion = async (req, res) => {
  const isStaff = req.user && STAFF_CONTENT.includes(req.user.role);
  const isApproved = isStaff && req.body.is_approved === true;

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
  } = req.body;

  const question = await prisma.questions.create({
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

  return sendSuccess(res, question, {
    status: 201,
    message: "Tạo câu hỏi thành công"
  });
};

exports.createMultipleQuestions = async (req, res) => {
  const questions = req.body;
  const isStaff = req.user && STAFF_CONTENT.includes(req.user.role);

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

  const createdQuestions = await prisma.questions.createManyAndReturn({
    data: formattedQuestions,
    skipDuplicates: true
  });

  return sendSuccess(res, createdQuestions, {
    status: 201,
    message: "Tạo danh sách câu hỏi thành công"
  });
};

exports.updateQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.questions.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy câu hỏi");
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
  } = req.body;

  const mergedType = question_type !== undefined ? question_type : existing.question_type;
  const mergedOptions = options !== undefined ? options : existing.options;
  const mergedCorrectAnswer = correct_answer !== undefined ? correct_answer : existing.correct_answer;

  validateMultipleChoice(mergedType, mergedOptions, mergedCorrectAnswer);

  const isStaff = req.user && STAFF_CONTENT.includes(req.user.role);

  const updatedQuestion = await prisma.questions.update({
    where: { id },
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
      is_reference: (is_reference !== undefined && isStaff) ? Boolean(is_reference) : undefined,
      access_tier: access_tier !== undefined ? access_tier : undefined,
      question_type: question_type !== undefined ? question_type : undefined,
      question_text: question_text !== undefined ? question_text : undefined,
      correct_answer: correct_answer !== undefined ? correct_answer : undefined,
      wrong_answers: wrong_answers !== undefined ? wrong_answers : undefined,
      options: options !== undefined ? options : undefined,
      explanation: explanation !== undefined ? explanation : undefined,
      is_ai_generated: is_ai_generated !== undefined ? Boolean(is_ai_generated) : undefined,
      is_approved: (is_approved !== undefined && isStaff) ? Boolean(is_approved) : undefined,
      moderation_status: (is_approved !== undefined && isStaff) ? (Boolean(is_approved) ? "APPROVED" : "PENDING") : undefined
    }
  });

  return sendSuccess(res, updatedQuestion, {
    message: "Cập nhật câu hỏi thành công"
  });
};

exports.deleteQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.questions.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy câu hỏi");
  }

  const deletedQuestion = await prisma.questions.update({
    where: { id },
    data: { is_delete: "1" }
  });

  return sendSuccess(res, deletedQuestion, {
    message: "Xóa câu hỏi thành công"
  });
};

exports.generateAiQuestions = async (req, res) => {
  const { vocabulary_list, config } = req.body;
  const aiQuestions = await questionService.processAiQuestions(vocabulary_list, config);
  return sendSuccess(res, aiQuestions);
};

exports.generateStaticQuestions = async (req, res) => {
  const { vocabulary_list, config } = req.body;
  if (!config || config.test_duration === undefined || config.test_duration === null || !Number.isInteger(Number(config.test_duration)) || Number(config.test_duration) <= 0) {
    throw badRequest('Thời gian làm bài (test_duration) là bắt buộc và phải là số nguyên dương', [
      { path: 'config.test_duration', message: 'Thời gian làm bài (test_duration) là bắt buộc và phải là số nguyên dương' }
    ]);
  }

  const targetType = config.question_types;
  const totalQuestionsRequested = vocabulary_list.length;
  const shuffledVocab = shuffleArray(vocabulary_list);
  const selectedVocab = shuffledVocab.slice(0, totalQuestionsRequested);

  const questions = [];

  for (let i = 0; i < selectedVocab.length; i++) {
    const item = selectedVocab[i];
    let questionText = "";
    let correctAnswer = "";
    let answerKey = "";

    switch (targetType) {
      case "LISTEN_TYPE_MEANING":
        questionText = item.word;
        correctAnswer = item.meaning;
        answerKey = "meaning";
        break;
      case "LISTEN_TYPE_WORD":
        questionText = item.word;
        correctAnswer = item.word;
        answerKey = "word";
        break;
      case "SEE_WORD_TYPE_MEANING":
        questionText = `Nghĩa của ${item.word} là gì ?`;
        correctAnswer = item.meaning;
        answerKey = "meaning";
        break;
      case "SEE_MEANING_TYPE_WORD":
        questionText = `Tiếng anh của "${item.meaning}" là gì ?`;
        correctAnswer = item.word;
        answerKey = "word";
        break;
      default:
        questionText = item.word;
        correctAnswer = item.meaning;
        answerKey = "meaning";
    }

    const dbVocabs = await prisma.vocabularies.findMany({
      where: {
        collection_id: item.collection_id,
        id: { not: item.id },
        is_delete: "0"
      },
      select: {
        [answerKey]: true
      }
    });

    const rawDistractors = dbVocabs.map((v) => v[answerKey]);
    const shuffledDistractors = shuffleArray(rawDistractors).slice(0, 3);
    const options = shuffleArray([...shuffledDistractors, correctAnswer]);

    questions.push({
      vocabulary_id: item.id,
      question_type: targetType,
      question: questionText,
      ipa: item.ipa,
      example_sentence: item.example_sentence,
      example_meaning: item.example_meaning,
      options: options,
      correct_answer: correctAnswer
    });
  }

  return sendSuccess(res, questions, {
    meta: {
      test_duration: Number(config.test_duration),
      total_questions: questions.length
    }
  });
};

exports.getQuizBySessionIdAndExamId = async (req, res) => {
  const examId = Number(req.params.exam_id);
  const sessionId = Number(req.params.session_id);
  const userId = Number(req.user.userId || req.user.id);

  const data = await prisma.quiz_sessions.findFirst({
    where: {
      id: sessionId,
      exam_id: examId,
      user_id: userId,
      is_delete: "0"
    },
    include: {
      quiz_results: true
    }
  });

  if (!data) {
    throw notFound("Không tìm thấy phiên làm bài tập");
  }

  return sendSuccess(res, data, {
    message: "Lấy thông tin phiên làm bài tập thành công"
  });
};

exports.moderateQuestion = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.questions.findFirst({
    where: { id, is_delete: "0" }
  });

  if (!existing) {
    throw notFound("Không tìm thấy câu hỏi");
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
  } = req.body;
  const mergedCorrectAnswer = correct_answer !== undefined ? correct_answer : existing.correct_answer;

  validateMultipleChoice(existing.question_type, existing.options, mergedCorrectAnswer);

  let nextApproved = existing.is_approved;
  let nextStatus = existing.moderation_status || (existing.is_approved ? "APPROVED" : "PENDING");
  let nextReason = rejection_reason !== undefined ? rejection_reason : existing.rejection_reason;

  if (moderation_status === "REJECTED") {
    nextApproved = false;
    nextStatus = "REJECTED";
  } else if (moderation_status === "APPROVED" || is_approved === true) {
    nextApproved = true;
    nextStatus = "APPROVED";
    nextReason = null;
  } else if (moderation_status === "PENDING" || is_approved === false) {
    nextApproved = false;
    nextStatus = "PENDING";
  }

  const updated = await prisma.questions.update({
    where: { id },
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

  return sendSuccess(res, updated, {
    message: "Cập nhật trạng thái duyệt câu hỏi thành công"
  });
};
