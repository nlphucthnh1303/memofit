require('dotenv').config({ quiet: true });
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const prisma = require('../src/lib/prisma');

const CRAWL_ROOT = process.env.CRAWLED_TOEIC_DIR || '/home/thnh/Documents/Projects/give-data-toeic';
const UPLOADS_ROOT = path.resolve(__dirname, '../uploads/crawled');

const MOCK_ERROR_PATTERNS = [
  'Nhầm trạng từ (-ly) và tính từ bổ nghĩa động từ',
  'Nghe sót cụm danh từ ghép (renewal clause)'
];

const PART_DURATION_MINUTES = {
  PART_1: 6,
  PART_2: 15,
  PART_3: 25,
  PART_4: 20,
  PART_5: 15,
  PART_6: 10,
  PART_7: 50
};

const stripHtml = (html) => {
  if (!html) return '';
  return String(html)
    .replace(/<\/(p|tr|div|h[1-6]|li|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const cleanPart5Prompt = (text) => String(text || '').replace(/^\s*:\s*/, '').trim();

const copyAllMedia = () => {
  const stats = { audio: 0, image: 0, skipped: 0 };
  for (const kind of ['audio', 'image']) {
    const srcDir = path.join(CRAWL_ROOT, 'media', kind);
    const dstDir = path.join(UPLOADS_ROOT, kind);
    fs.mkdirSync(dstDir, { recursive: true });
    if (!fs.existsSync(srcDir)) continue;
    for (const file of fs.readdirSync(srcDir)) {
      const src = path.join(srcDir, file);
      const dst = path.join(dstDir, file);
      const srcStat = fs.statSync(src);
      if (!srcStat.isFile()) continue;
      if (fs.existsSync(dst) && fs.statSync(dst).size === srcStat.size) {
        stats.skipped += 1;
        continue;
      }
      fs.copyFileSync(src, dst);
      stats[kind] += 1;
    }
  }
  return stats;
};

const resolveLocalMediaUrl = (sourceUrl, kind) => {
  if (!sourceUrl) return null;
  const urlHash = crypto.createHash('sha1').update(sourceUrl).digest('hex');
  let ext = '';
  try {
    ext = path.extname(new URL(sourceUrl).pathname).toLowerCase();
  } catch {
    ext = '';
  }
  if (!ext) {
    ext = kind === 'audio' ? '.mp3' : '.jpg';
  }
  const fileName = `${urlHash}${ext}`;
  const diskPath = path.join(UPLOADS_ROOT, kind, fileName);
  if (fs.existsSync(diskPath)) {
    return `/uploads/crawled/${kind}/${fileName}`;
  }
  return sourceUrl;
};

const detectPassageType = (taskFormat, html, questionNumbers) => {
  if (taskFormat === 'toeic_reading_part7_double_passages') return 'DOUBLE';
  if (taskFormat === 'toeic_reading_part7_triple_passages') return 'TRIPLE';
  if (taskFormat === 'toeic_reading_part7_single_passage') return 'SINGLE';

  const maxQ = Math.max(...questionNumbers.map((n) => Number(n) || 0));
  if (taskFormat === 'toeic_full_reading' && maxQ > 0) {
    if (maxQ >= 186 || (maxQ >= 86 && maxQ <= 100)) return 'TRIPLE';
    if (maxQ >= 176 || (maxQ >= 76 && maxQ <= 85)) return 'DOUBLE';
    return 'SINGLE';
  }

  const headingMatch = String(html || '').match(/<h4[^>]*>([\s\S]*?)<\/h4>/i);
  if (headingMatch) {
    const heading = stripHtml(headingMatch[1]).toLowerCase();
    const afterFollowing = heading.split('refer to the following')[1] || '';
    if (afterFollowing) {
      const cleaned = afterFollowing.replace(/\.+$/, '').trim();
      const commaCount = (cleaned.match(/,/g) || []).length;
      if (commaCount >= 2 || (commaCount >= 1 && cleaned.includes(' and ')) || cleaned.includes('three ')) {
        return 'TRIPLE';
      }
      if (cleaned.includes(' and ') || commaCount === 1 || cleaned.includes('two ')) {
        return 'DOUBLE';
      }
    }
  }

  if (maxQ >= 186 || (maxQ >= 86 && maxQ <= 100)) return 'TRIPLE';
  if (maxQ >= 176 || (maxQ >= 76 && maxQ <= 85)) return 'DOUBLE';
  return 'SINGLE';
};

const extractWritingKeywords = (promptHtml) => {
  const altMatch = String(promptHtml || '').match(/alt="([^"]+)"/i);
  if (altMatch) {
    return altMatch[1]
      .split(/[\/,]/)
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 2);
  }
  const boldDivMatch = String(promptHtml || '').match(/<div[^>]*font-bold[^>]*>([\s\S]*?)<\/div>/i);
  const rawText = boldDivMatch ? stripHtml(boldDivMatch[1]) : stripHtml(promptHtml);
  return rawText
    .split(/[\/,]/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2);
};

const extractWritingPromptBody = (promptHtml) => {
  const withoutDirectionsHeader = String(promptHtml || '')
    .replace(/<div class="bg-neutral-100[^"]*">[\s\S]*?<\/div>/gi, '\n')
    .trim();
  return stripHtml(withoutDirectionsHeader) || stripHtml(promptHtml);
};

const resolveWritingPartCode = (taskFormat, partNumber) => {
  if (taskFormat === 'toeic_writing_q1_5_sentence_based_on_picture') return 'WRITING_PART_1';
  if (taskFormat === 'toeic_writing_q6_7_respond_to_written_request') return 'WRITING_PART_2';
  if (partNumber === 1) return 'WRITING_PART_1';
  if (partNumber === 2) return 'WRITING_PART_2';
  return 'WRITING_PART_3';
};

const resolveDurationMinutes = (partCode, questionCount) => {
  if (partCode === 'PART_7') {
    return Math.max(5, Math.round(questionCount * 0.95));
  }
  if (partCode === 'PART_6') {
    return Math.max(4, Math.round(questionCount * 0.65));
  }
  return PART_DURATION_MINUTES[partCode] || Math.max(5, questionCount);
};

const buildExamTitle = (rawTitle, partCode, isFullTest) => {
  if (!isFullTest) {
    return String(rawTitle || '').slice(0, 255);
  }
  const baseTitle = String(rawTitle || '')
    .replace(/\s*\((Listening|Reading)\)\s*$/i, '')
    .trim();
  const partLabel = partCode.replace('PART_', 'Part ');
  return `${baseTitle} · ${partLabel}`.slice(0, 255);
};

const runInChunks = async (items, chunkSize, worker) => {
  const results = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    const chunkResults = await Promise.all(chunk.map((item) => worker(item)));
    results.push(...chunkResults);
  }
  return results;
};

const cleanupObsoleteData = async (db, keptIds) => {
  const keptQuestionIds = Array.from(keptIds.questionIds);
  const keptPassageIds = Array.from(keptIds.passageIds);
  const keptExamIds = Array.from(keptIds.examIds);
  const keptWritingIds = Array.from(keptIds.writingIds);
  const keptSpeakingIds = Array.from(keptIds.speakingIds);

  const lrMock = await db.questions.updateMany({
    where: {
      is_delete: '0',
      skill: { in: ['LISTENING', 'READING'] },
      is_ai_generated: false,
      id: { notIn: keptQuestionIds.length > 0 ? keptQuestionIds : [-1] }
    },
    data: { is_delete: '1' }
  });

  const allFoundationRef = await db.questions.findMany({
    where: {
      is_delete: '0',
      skill: 'FOUNDATION',
      is_reference: true,
      is_ai_generated: false
    },
    select: { id: true, metadata: true }
  });
  const foundationMockIds = allFoundationRef
    .filter((q) => !q.metadata || typeof q.metadata !== 'object' || !q.metadata.externalId)
    .map((q) => q.id);

  let foundationMockCount = 0;
  if (foundationMockIds.length > 0) {
    const res = await db.questions.updateMany({
      where: { id: { in: foundationMockIds } },
      data: { is_delete: '1' }
    });
    foundationMockCount = res.count;
  }

  const passagesRemoved = await db.reading_passages.updateMany({
    where: {
      is_delete: '0',
      is_ai_generated: false,
      id: { notIn: keptPassageIds.length > 0 ? keptPassageIds : [-1] }
    },
    data: { is_delete: '1' }
  });

  const examsToRemove = await db.exams.findMany({
    where: {
      is_delete: '0',
      id: { notIn: keptExamIds.length > 0 ? keptExamIds : [-1] }
    },
    select: { id: true }
  });
  const removedExamIds = examsToRemove.map((e) => e.id);
  if (removedExamIds.length > 0) {
    await db.exams.updateMany({
      where: { id: { in: removedExamIds } },
      data: { is_delete: '1' }
    });
  }
  await db.exam_questions.deleteMany({
    where: {
      OR: [
        ...(removedExamIds.length > 0 ? [{ exam_id: { in: removedExamIds } }] : []),
        { exams: { is_delete: '1' } }
      ]
    }
  });

  const writingRemoved = await db.writing_prompts.updateMany({
    where: {
      is_delete: '0',
      id: { notIn: keptWritingIds.length > 0 ? keptWritingIds : [-1] }
    },
    data: { is_delete: '1' }
  });

  const speakingRemoved = await db.speaking_prompts.updateMany({
    where: {
      is_delete: '0',
      id: { notIn: keptSpeakingIds.length > 0 ? keptSpeakingIds : [-1] }
    },
    data: { is_delete: '1' }
  });

  const stagesRemoved = await db.path_stages.updateMany({
    where: { is_delete: '0' },
    data: { is_delete: '1' }
  });
  const pathsRemoved = await db.learning_paths.updateMany({
    where: { is_delete: '0' },
    data: { is_delete: '1' }
  });

  const mockVideos = await db.interactive_videos.findMany({
    where: {
      is_delete: '0',
      OR: [
        { video_url: { contains: 'BigBuckBunny' } },
        { title: 'Workplace Communication Essentials' }
      ]
    },
    select: { id: true }
  });
  const mockVideoIds = mockVideos.map((v) => v.id);
  if (mockVideoIds.length > 0) {
    await db.video_subtitles.deleteMany({ where: { video_id: { in: mockVideoIds } } });
    await db.interactive_videos.updateMany({
      where: { id: { in: mockVideoIds } },
      data: { is_delete: '1' }
    });
  }

  const errorLogsRemoved = await db.user_error_logs.deleteMany({
    where: {
      source_id: null,
      error_pattern: { in: MOCK_ERROR_PATTERNS }
    }
  });

  return {
    removedLrQuestions: lrMock.count,
    removedFoundationQuestions: foundationMockCount,
    removedPassages: passagesRemoved.count,
    removedExams: removedExamIds.length,
    removedWritingPrompts: writingRemoved.count,
    removedSpeakingPrompts: speakingRemoved.count,
    removedPathStages: stagesRemoved.count,
    removedLearningPaths: pathsRemoved.count,
    removedMockVideos: mockVideoIds.length,
    removedMockErrorLogs: errorLogsRemoved.count
  };
};

async function seedCrawledToeic(db = prisma) {
  const mediaStats = copyAllMedia();
  const testsDir = path.join(CRAWL_ROOT, 'output/tests');
  if (!fs.existsSync(testsDir)) {
    throw new Error(`Crawled tests directory not found: ${testsDir}`);
  }

  const [existingPassages, existingQuestions, existingExams, existingWriting, existingSpeaking] = await Promise.all([
    db.reading_passages.findMany({ select: { id: true, title: true } }),
    db.questions.findMany({
      where: { skill: { in: ['LISTENING', 'READING'] } },
      select: { id: true, metadata: true }
    }),
    db.exams.findMany({ select: { id: true, title: true } }),
    db.writing_prompts.findMany({ select: { id: true, title: true } }),
    db.speaking_prompts.findMany({ select: { id: true, title: true } })
  ]);

  const passageByTitle = new Map();
  for (const p of existingPassages) {
    if (p.title) passageByTitle.set(p.title, p.id);
  }

  const questionByExternalKey = new Map();
  for (const q of existingQuestions) {
    const extId = q.metadata && typeof q.metadata === 'object' ? q.metadata.externalId : null;
    const qNum = q.metadata && typeof q.metadata === 'object' ? q.metadata.questionNumber : null;
    if (extId && qNum !== null && qNum !== undefined) {
      questionByExternalKey.set(`${extId}:${qNum}`, q.id);
    }
  }

  const examByTitle = new Map();
  for (const e of existingExams) {
    if (e.title) examByTitle.set(e.title, e.id);
  }

  const writingByTitle = new Map();
  for (const w of existingWriting) {
    if (w.title) writingByTitle.set(w.title, w.id);
  }

  const speakingByTitle = new Map();
  for (const s of existingSpeaking) {
    if (s.title) speakingByTitle.set(s.title, s.id);
  }

  const keptIds = {
    questionIds: new Set(),
    passageIds: new Set(),
    examIds: new Set(),
    writingIds: new Set(),
    speakingIds: new Set()
  };

  const passagePayloads = [];
  const questionPayloads = [];
  const writingPayloads = [];
  const speakingPayloads = [];
  const examSpecs = [];

  const dirs = fs.readdirSync(testsDir).sort();
  let part1StandaloneIndex = 0;

  for (const dir of dirs) {
    const filePath = path.join(testsDir, dir, 'test.json');
    if (!fs.existsSync(filePath)) continue;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const skillUpper = String(raw.skill || '').toUpperCase();
    const topAudio = (raw.media || []).find((m) => m.kind === 'audio');
    const topAudioUrl = topAudio ? resolveLocalMediaUrl(topAudio.sourceUrl, 'audio') : null;

    if (skillUpper === 'WRITING') {
      for (const part of raw.parts || []) {
        const writingPart = resolveWritingPartCode(raw.taskFormat, part.partNumber);
        for (const group of part.groups || []) {
          for (const q of group.questions || []) {
            const title = `${raw.title} · Câu ${q.questionNumber}`.slice(0, 255);
            const img = (q.media || []).find((m) => m.kind === 'image') || (group.media || []).find((m) => m.kind === 'image');
            const imageUrl = img ? resolveLocalMediaUrl(img.sourceUrl, 'image') : null;

            if (writingPart === 'WRITING_PART_1') {
              const keywords = extractWritingKeywords(q.prompt);
              writingPayloads.push({
                title,
                toeic_part: 'WRITING_PART_1',
                level: 'B1',
                access_tier: 'FREE',
                is_reference: true,
                image_url: imageUrl,
                target_keywords: keywords.length > 0 ? keywords : null,
                prompt_text: keywords.length > 0
                  ? `Viết 1 câu mô tả bức ảnh, sử dụng chính xác 2 từ khóa: ${keywords.join(', ')}.`
                  : 'Viết 1 câu mô tả chính xác bức ảnh theo chuẩn TOEIC Writing Part 1.',
                outline_hints: ['Mô tả đúng chủ thể và hành động chính trong ảnh.', 'Dùng đủ từ khóa gợi ý.'],
                model_answer: stripHtml(q.sampleAnswer) || null,
                min_words: 8,
                max_words: 45,
                is_delete: '0'
              });
            } else if (writingPart === 'WRITING_PART_2') {
              writingPayloads.push({
                title,
                toeic_part: 'WRITING_PART_2',
                level: 'B2',
                access_tier: 'PRO',
                is_reference: true,
                image_url: null,
                target_keywords: null,
                prompt_text: extractWritingPromptBody(q.prompt),
                outline_hints: ['Phản hồi đúng người gửi, đủ ý theo yêu cầu trong Directions.'],
                model_answer: stripHtml(q.sampleAnswer) || null,
                min_words: 50,
                max_words: 150,
                is_delete: '0'
              });
            } else {
              writingPayloads.push({
                title,
                toeic_part: 'WRITING_PART_3',
                level: 'B2',
                access_tier: 'PRO',
                is_reference: true,
                image_url: null,
                target_keywords: null,
                prompt_text: extractWritingPromptBody(q.prompt),
                outline_hints: ['Nêu rõ quan điểm, phát triển ít nhất 2 luận điểm kèm ví dụ và kết luận ngắn gọn.'],
                model_answer: stripHtml(q.sampleAnswer) || null,
                min_words: 200,
                max_words: 400,
                is_delete: '0'
              });
            }
          }
        }
      }
      continue;
    }

    if (skillUpper === 'SPEAKING') {
      for (const part of raw.parts || []) {
        const speakingPart = `SPEAKING_PART_${part.partNumber}`;
        const isFree = part.partNumber === 1 || part.partNumber === 2;
        const prepSeconds = part.partNumber === 3 ? 15 : 30;
        const speakSeconds = part.partNumber === 5 ? 60 : part.partNumber === 3 ? 30 : 45;

        for (const group of part.groups || []) {
          const groupImg = (group.media || []).find((m) => m.kind === 'image');
          const groupAudio = (group.media || []).find((m) => m.kind === 'audio');
          for (const q of group.questions || []) {
            const title = `${raw.title} · Câu ${q.questionNumber}`.slice(0, 255);
            const qImg = (q.media || []).find((m) => m.kind === 'image') || groupImg;
            const qAudio = (q.media || []).find((m) => m.kind === 'audio') || groupAudio || topAudio;
            const imageUrl = qImg ? resolveLocalMediaUrl(qImg.sourceUrl, 'image') : null;
            const audioUrl = qAudio ? resolveLocalMediaUrl(qAudio.sourceUrl, 'audio') : null;
            const cleanedPrompt = stripHtml(q.prompt);
            const cleanedSample = stripHtml(q.sampleAnswer) || null;
            const promptText =
              cleanedPrompt ||
              (part.partNumber === 2
                ? 'Miêu tả chi tiết bức tranh theo đúng chuẩn TOEIC Speaking Part 2.'
                : `${raw.title} · Câu ${q.questionNumber}`);

            speakingPayloads.push({
              title,
              toeic_part: speakingPart,
              level: isFree ? 'B1' : 'B2',
              access_tier: isFree ? 'FREE' : 'PRO',
              is_reference: true,
              prompt_text: promptText,
              context_text: group.passage ? stripHtml(group.passage) : null,
              image_url: imageUrl,
              audio_url: audioUrl,
              prep_seconds: prepSeconds,
              speak_seconds: speakSeconds,
              target_keywords: null,
              sample_answer: part.partNumber === 1 ? (cleanedSample || cleanedPrompt || null) : cleanedSample,
              is_delete: '0'
            });
          }
        }
      }
      continue;
    }

    if (skillUpper === 'LISTENING' || skillUpper === 'READING') {
      const isFullTest = raw.taskFormat === 'toeic_full_listening' || raw.taskFormat === 'toeic_full_reading';
      for (const part of raw.parts || []) {
        const partCode = `PART_${part.partNumber}`;
        if (!isFullTest && partCode === 'PART_1') {
          part1StandaloneIndex += 1;
        }
        const examTitle = buildExamTitle(raw.title, partCode, isFullTest);
        const examTier =
          (!isFullTest && partCode === 'PART_1' && part1StandaloneIndex <= 10) ||
          (isFullTest && partCode === 'PART_1') ||
          partCode === 'PART_2' ||
          partCode === 'PART_5' ||
          partCode === 'PART_6' ||
          raw.taskFormat === 'toeic_reading_part7_single_passage'
            ? 'FREE'
            : 'PRO';

        const examQuestionKeys = [];

        for (const group of part.groups || []) {
          let passageTitle = null;
          if (skillUpper === 'READING' && group.passage) {
            const qNumbers = (group.questions || []).map((q) => q.questionNumber);
            const passageType = partCode === 'PART_7'
              ? detectPassageType(raw.taskFormat, group.passage, qNumbers)
              : 'SINGLE';
            const cleanedContent = stripHtml(group.passage);
            passageTitle = `${raw.title} (${group.questionRange || dir})`.slice(0, 255);
            passagePayloads.push({
              title: passageTitle,
              content: cleanedContent,
              level: passageType === 'SINGLE' ? 'B1' : 'B2',
              passage_type: passageType,
              sections: null,
              is_ai_generated: false,
              is_approved: true,
              is_delete: '0'
            });
          }

          const groupTranscript = group.transcript ? stripHtml(group.transcript) : null;

          for (const q of group.questions || []) {
            const opts = Array.isArray(q.options) ? q.options : [];
            const optionContents = opts.map((o) => String(o.content || '').trim()).filter(Boolean);
            const matchedCorrect = opts.find(
              (o) => String(o.label || '').toUpperCase() === String(q.correctOption || '').toUpperCase()
            );
            const correctAnswer = matchedCorrect
              ? String(matchedCorrect.content || '').trim()
              : (optionContents[0] || '');
            const wrongAnswers = optionContents.filter((c) => c !== correctAnswer);
            const qImg = (q.media || []).find((m) => m.kind === 'image') || (group.media || []).find((m) => m.kind === 'image');
            const qAudio = (q.media || []).find((m) => m.kind === 'audio') || (group.media || []).find((m) => m.kind === 'audio');
            const imageUrl = qImg ? resolveLocalMediaUrl(qImg.sourceUrl, 'image') : null;
            const audioUrl = qAudio ? resolveLocalMediaUrl(qAudio.sourceUrl, 'audio') : topAudioUrl;

            const rawPrompt = stripHtml(q.prompt);
            const cleanedPrompt = partCode === 'PART_5' ? cleanPart5Prompt(rawPrompt) : rawPrompt;
            const questionText = cleanedPrompt || `${raw.title} · Câu ${q.questionNumber}`;
            const externalKey = `${raw.externalId}:${q.questionNumber}`;

            questionPayloads.push({
              externalKey,
              passageTitle,
              data: {
                skill: skillUpper,
                toeic_part: partCode,
                cefr_level: examTier === 'FREE' ? 'B1' : 'B2',
                toeic_band: examTier === 'FREE' ? '650' : '800+',
                question_type: 'MULTIPLE_CHOICE',
                question_text: questionText,
                options: optionContents,
                correct_answer: correctAnswer,
                wrong_answers: wrongAnswers,
                explanation: stripHtml(q.explanation) || null,
                transcript: groupTranscript,
                audio_url: audioUrl,
                image_url: imageUrl,
                is_reference: true,
                is_ai_generated: false,
                is_approved: true,
                moderation_status: 'APPROVED',
                access_tier: examTier,
                metadata: {
                  externalId: raw.externalId,
                  questionNumber: q.questionNumber
                },
                is_delete: '0'
              }
            });
            examQuestionKeys.push(externalKey);
          }
        }

        if (examQuestionKeys.length > 0) {
          examSpecs.push({
            title: examTitle,
            description: `${examTitle} (${examQuestionKeys.length} câu hỏi chuẩn TOEIC).`,
            exam_type: 'PART_PRACTICE',
            skill: skillUpper,
            toeic_part: partCode,
            status: 'PUBLISHED',
            access_tier: examTier,
            duration_minutes: resolveDurationMinutes(partCode, examQuestionKeys.length),
            time_limit_minutes: resolveDurationMinutes(partCode, examQuestionKeys.length),
            total_questions: examQuestionKeys.length,
            passing_score: 60,
            is_delete: '0',
            questionKeys: examQuestionKeys
          });
        }
      }
    }
  }

  const uniquePassagesMap = new Map();
  for (const p of passagePayloads) {
    uniquePassagesMap.set(p.title, p);
  }
  await runInChunks(Array.from(uniquePassagesMap.values()), 25, async (pData) => {
    const existingId = passageByTitle.get(pData.title);
    if (existingId) {
      await db.reading_passages.update({ where: { id: existingId }, data: pData });
      keptIds.passageIds.add(existingId);
    } else {
      const created = await db.reading_passages.create({ data: pData });
      passageByTitle.set(pData.title, created.id);
      keptIds.passageIds.add(created.id);
    }
  });

  await runInChunks(questionPayloads, 25, async (item) => {
    const passageId = item.passageTitle ? (passageByTitle.get(item.passageTitle) || null) : null;
    const payload = { ...item.data, passage_id: passageId };
    const existingId = questionByExternalKey.get(item.externalKey);
    if (existingId) {
      await db.questions.update({ where: { id: existingId }, data: payload });
      keptIds.questionIds.add(existingId);
    } else {
      const created = await db.questions.create({ data: payload });
      questionByExternalKey.set(item.externalKey, created.id);
      keptIds.questionIds.add(created.id);
    }
  });

  await runInChunks(examSpecs, 15, async (spec) => {
    const { questionKeys, ...examData } = spec;
    const existingId = examByTitle.get(examData.title);
    let examId = existingId;
    if (examId) {
      await db.exams.update({ where: { id: examId }, data: examData });
      await db.exam_questions.deleteMany({ where: { exam_id: examId } });
    } else {
      const created = await db.exams.create({ data: examData });
      examId = created.id;
      examByTitle.set(examData.title, examId);
    }
    keptIds.examIds.add(examId);
    const links = questionKeys
      .map((key, idx) => ({
        exam_id: examId,
        question_id: questionByExternalKey.get(key),
        order_index: idx + 1,
        is_delete: '0'
      }))
      .filter((l) => Boolean(l.question_id));
    if (links.length > 0) {
      await db.exam_questions.createMany({ data: links });
    }
  });

  await runInChunks(writingPayloads, 20, async (wData) => {
    const existingId = writingByTitle.get(wData.title);
    if (existingId) {
      await db.writing_prompts.update({ where: { id: existingId }, data: wData });
      keptIds.writingIds.add(existingId);
    } else {
      const created = await db.writing_prompts.create({ data: wData });
      writingByTitle.set(wData.title, created.id);
      keptIds.writingIds.add(created.id);
    }
  });

  await runInChunks(speakingPayloads, 20, async (sData) => {
    const existingId = speakingByTitle.get(sData.title);
    if (existingId) {
      await db.speaking_prompts.update({ where: { id: existingId }, data: sData });
      keptIds.speakingIds.add(existingId);
    } else {
      const created = await db.speaking_prompts.create({ data: sData });
      speakingByTitle.set(sData.title, created.id);
      keptIds.speakingIds.add(created.id);
    }
  });

  const cleanupStats = await cleanupObsoleteData(db, keptIds);

  return {
    mediaStats,
    counts: {
      passages: keptIds.passageIds.size,
      questions: keptIds.questionIds.size,
      exams: keptIds.examIds.size,
      writingPrompts: keptIds.writingIds.size,
      speakingPrompts: keptIds.speakingIds.size
    },
    cleanupStats
  };
}

module.exports = { seedCrawledToeic };

if (require.main === module) {
  seedCrawledToeic(prisma)
    .then((summary) => {
      console.log('CRAWLED_TOEIC_IMPORT_DONE', JSON.stringify(summary));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
