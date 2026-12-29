const prisma = require('../lib/prisma');
const subscriptionGuard = require('./subscriptionGuard.service');
const analyticsService = require('./analytics.service');
const { buildDueReviewWhere } = require('./srsReview.service');
const { formatToeicPartLabel } = require('../utils/textMetrics');

const SKILL_TO_MENU = {
  FOUNDATION: 'foundation',
  LISTENING: 'listening',
  READING: 'reading',
  SPEAKING: 'speaking',
  WRITING: 'writing'
};

const SKILL_LABELS = {
  FOUNDATION: 'Nền tảng từ vựng & ngữ pháp',
  LISTENING: 'Nghe hiểu (Part 1-4)',
  READING: 'Đọc hiểu (Part 5-7)',
  SPEAKING: 'Luyện nói AI',
  WRITING: 'Luyện viết AI'
};

const toLocalDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const toShortDateLabel = (date) => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
};

const computeActivityLevel = (wordsLearned, attempts, studyMinutes) => {
  const total = wordsLearned + attempts + Math.round(studyMinutes / 5);
  if (total <= 0) return 0;
  if (total <= 4) return 1;
  if (total <= 12) return 2;
  if (total <= 24) return 3;
  return 4;
};

const buildVocabStats = (foundationVocabTotal, vocabStatusGroups, recentVocabReviews, dueSrsCount) => {
  const vocabCounts = { learning: 0, mastered: 0, warning: 0 };
  for (const row of vocabStatusGroups) {
    const statusKey = String(row.status || '').toLowerCase();
    if (statusKey === 'mastered') vocabCounts.mastered += row._count.id;
    else if (statusKey === 'warning') vocabCounts.warning += row._count.id;
    else vocabCounts.learning += row._count.id;
  }
  const tracked = vocabCounts.learning + vocabCounts.mastered + vocabCounts.warning;
  const unseen = Math.max(0, foundationVocabTotal - tracked);

  return {
    total: foundationVocabTotal,
    tracked,
    mastered: vocabCounts.mastered,
    learning: vocabCounts.learning,
    warning: vocabCounts.warning,
    unseen,
    dueReview: dueSrsCount,
    recentWords: recentVocabReviews.map((item) => ({
      id: item.vocabulary_id,
      word: item.vocabularies?.word || '',
      pos: item.vocabularies?.pos || null,
      meaning: item.vocabularies?.meaning || '',
      status: item.status || 'learning',
      repetitions: item.repetitions ?? 0,
      intervalDays: item.interval_days ?? 0,
      lastReviewedAt: item.last_reviewed_at ? item.last_reviewed_at.toISOString() : null,
      nextReviewDate: item.next_review_date ? item.next_review_date.toISOString() : null
    }))
  };
};

const buildSkillProgress = ({
  skillTrack,
  isMenuEnabled,
  distinctAttempts,
  totalsBySkill,
  foundationVocabTotal,
  trackedVocabCount,
  speakingPromptTotal,
  writingPromptTotal,
  speakingAttemptedPrompts,
  writingAttemptedPrompts,
  attemptAccuracyGroups,
  avgSpeakingScore,
  avgWritingScore
}) => {
  const accuracyBySkillMap = new Map();
  let totalPracticeAttempts = 0;
  let totalCorrectAttempts = 0;
  for (const row of attemptAccuracyGroups) {
    const sk = String(row.skill || '').toUpperCase();
    const entry = accuracyBySkillMap.get(sk) || { total: 0, correct: 0 };
    entry.total += row._count.id;
    totalPracticeAttempts += row._count.id;
    if (row.is_correct) {
      entry.correct += row._count.id;
      totalCorrectAttempts += row._count.id;
    }
    accuracyBySkillMap.set(sk, entry);
  }

  const attemptMap = new Map();
  for (const row of distinctAttempts) {
    const sk = String(row.skill || '').toUpperCase();
    attemptMap.set(sk, (attemptMap.get(sk) || 0) + 1);
  }

  const totalMap = new Map(totalsBySkill.map((r) => [String(r.skill || '').toUpperCase(), r._count.id]));
  totalMap.set('FOUNDATION', (totalMap.get('FOUNDATION') || 0) + foundationVocabTotal);
  totalMap.set('SPEAKING', speakingPromptTotal);
  totalMap.set('WRITING', writingPromptTotal);

  const candidateSkills =
    skillTrack === 'TWO_SKILLS'
      ? ['FOUNDATION', 'LISTENING', 'READING']
      : ['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING'];

  const skillProgress = candidateSkills
    .filter((sk) => isMenuEnabled(SKILL_TO_MENU[sk]))
    .map((sk) => {
      let attempted = attemptMap.get(sk) || 0;
      if (sk === 'FOUNDATION') attempted += trackedVocabCount;
      if (sk === 'SPEAKING') attempted = speakingAttemptedPrompts.length;
      if (sk === 'WRITING') attempted = writingAttemptedPrompts.length;
      const total = totalMap.get(sk) || 0;
      const completionRate = total > 0 ? Math.min(100, Math.round((attempted / total) * 100)) : 0;
      const acc = accuracyBySkillMap.get(sk);
      const accuracyRate = acc && acc.total > 0 ? Math.round((acc.correct / acc.total) * 100) : null;
      const aiAvgScore = sk === 'SPEAKING' ? avgSpeakingScore : sk === 'WRITING' ? avgWritingScore : null;
      return {
        skill: sk,
        label: SKILL_LABELS[sk] || sk,
        menuKey: SKILL_TO_MENU[sk],
        attempted,
        total,
        completionRate,
        accuracyRate,
        aiAvgScore
      };
    });

  return { skillProgress, totalPracticeAttempts, totalCorrectAttempts };
};

const buildActivityTimelines = ({
  now,
  totalHeatmapDays,
  streakHistoryRows,
  recentPracticeRows,
  recentSpeaking,
  recentWriting,
  isMenuEnabled
}) => {
  const streakByDate = new Map();
  for (const row of streakHistoryRows) {
    const key = row.study_date.toISOString().slice(0, 10);
    streakByDate.set(key, {
      wordsLearned: row.words_learned || 0,
      studyMinutes: Math.round((row.study_time_seconds || 0) / 60)
    });
  }

  const practiceByDate = new Map();
  const groupedRecentPractice = new Map();
  for (const row of recentPracticeRows) {
    if (!row.created_at) continue;
    const key = toLocalDateKey(row.created_at);
    const dayEntry = practiceByDate.get(key) || { attempts: 0, correct: 0 };
    dayEntry.attempts += 1;
    if (row.is_correct) dayEntry.correct += 1;
    practiceByDate.set(key, dayEntry);

    const skillKey = `${key}:${row.skill}:${row.toeic_part || 'ALL'}`;
    if (!groupedRecentPractice.has(skillKey) && groupedRecentPractice.size < 8) {
      groupedRecentPractice.set(skillKey, {
        id: `practice-${skillKey}`,
        type: 'PRACTICE',
        skill: row.skill,
        menuKey: SKILL_TO_MENU[String(row.skill || '').toUpperCase()] || 'reading',
        title: row.toeic_part
          ? `${SKILL_LABELS[row.skill] || row.skill} · ${formatToeicPartLabel(row.toeic_part)}`
          : SKILL_LABELS[row.skill] || row.skill,
        total: 0,
        correct: 0,
        occurredAt: row.created_at.toISOString()
      });
    }
    const bucket = groupedRecentPractice.get(skillKey);
    if (bucket) {
      bucket.total += 1;
      if (row.is_correct) bucket.correct += 1;
    }
  }

  const weeklyActivity = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toLocalDateKey(d);
    const s = streakByDate.get(key) || { wordsLearned: 0, studyMinutes: 0 };
    const p = practiceByDate.get(key) || { attempts: 0, correct: 0 };
    weeklyActivity.push({
      dateKey: key,
      label: toShortDateLabel(d),
      wordsLearned: s.wordsLearned,
      studyMinutes: s.studyMinutes,
      attempts: p.attempts,
      correctAttempts: p.correct
    });
  }

  const heatmapDays = [];
  for (let offset = totalHeatmapDays - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toLocalDateKey(d);
    const s = streakByDate.get(key) || { wordsLearned: 0, studyMinutes: 0 };
    const p = practiceByDate.get(key) || { attempts: 0, correct: 0 };
    heatmapDays.push({
      date: key,
      wordsLearned: s.wordsLearned,
      studyMinutes: s.studyMinutes,
      attempts: p.attempts,
      level: computeActivityLevel(s.wordsLearned, p.attempts, s.studyMinutes)
    });
  }

  const recentActivities = [
    ...Array.from(groupedRecentPractice.values()).map((item) => ({
      id: item.id,
      type: item.type,
      menuKey: item.menuKey,
      title: item.title,
      subtitle: `Đúng ${item.correct}/${item.total} câu (${Math.round((item.correct / Math.max(1, item.total)) * 100)}%)`,
      occurredAt: item.occurredAt
    })),
    ...recentSpeaking.map((item) => ({
      id: `spk-${item.id}`,
      type: 'SPEAKING',
      menuKey: 'speaking',
      title: item.prompt?.title || 'Luyện nói AI',
      subtitle:
        item.score != null ? `Điểm AI: ${item.score}/100` : `Thời lượng ${item.duration_seconds || 0} giây`,
      occurredAt: item.created_at ? item.created_at.toISOString() : now.toISOString()
    })),
    ...recentWriting.map((item) => ({
      id: `wrt-${item.id}`,
      type: 'WRITING',
      menuKey: 'writing',
      title: item.title || item.prompt?.title || 'Luyện viết AI',
      subtitle: item.score != null ? `Điểm AI: ${item.score}/100` : `${item.word_count || 0} từ`,
      occurredAt: item.created_at ? item.created_at.toISOString() : now.toISOString()
    }))
  ]
    .filter((act) => isMenuEnabled(act.menuKey))
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, 6);

  return { streakByDate, weeklyActivity, heatmapDays, recentActivities };
};

const buildDailyMixAndWeaknesses = ({ dueSrsCount, unresolvedErrors, sampleQuestions, isMenuEnabled }) => {
  const dailyMix = [];
  if (dueSrsCount > 0 && isMenuEnabled('srs')) {
    dailyMix.push({
      id: 'mix-srs',
      menuKey: 'srs',
      title: `Ôn tập ${dueSrsCount} thẻ từ vựng đến hạn`,
      reason: 'Nhắc lại ngắt quãng SM-2 giúp giữ trí nhớ dài hạn',
      priority: 'HIGH'
    });
  }

  const dedupedErrors = [];
  const errorMap = new Map();
  for (const errLog of unresolvedErrors) {
    const key = `${errLog.skill}:${errLog.toeic_part || ''}:${errLog.error_pattern}`;
    const existing = errorMap.get(key);
    if (existing) {
      existing.occurrence_count += errLog.occurrence_count || 1;
    } else {
      const cloned = { ...errLog };
      errorMap.set(key, cloned);
      dedupedErrors.push(cloned);
    }
  }

  const seenErrorKeys = new Set();
  for (const errLog of dedupedErrors) {
    if (dailyMix.length >= 3) break;
    const key = `${errLog.skill}:${errLog.toeic_part || ''}:${errLog.error_pattern}`;
    if (seenErrorKeys.has(key)) continue;
    seenErrorKeys.add(key);

    const menuKey = SKILL_TO_MENU[String(errLog.skill || '').toUpperCase()] || 'srs';
    if (!isMenuEnabled(menuKey) && !isMenuEnabled('srs')) continue;
    const partText = formatToeicPartLabel(errLog.toeic_part) || errLog.skill;
    dailyMix.push({
      id: `mix-err-${errLog.id}`,
      menuKey: isMenuEnabled('srs') ? 'srs' : menuKey,
      title: formatToeicPartLabel(errLog.error_pattern),
      reason: `Lặp lại ${errLog.occurrence_count} lần (${partText})`,
      priority: 'HIGH'
    });
  }

  for (const sample of sampleQuestions) {
    if (dailyMix.length >= 3) break;
    const sk = String(sample.skill || 'READING').toUpperCase();
    const menuKey = SKILL_TO_MENU[sk] || 'reading';
    if (!isMenuEnabled(menuKey)) continue;
    if (dailyMix.some((item) => item.menuKey === menuKey)) continue;
    dailyMix.push({
      id: `mix-q-${sample.id}`,
      menuKey,
      title: SKILL_LABELS[sk] || 'Luyện tập TOEIC',
      reason: sample.toeic_part ? `Gợi ý luyện ${formatToeicPartLabel(sample.toeic_part)}` : 'Bài luyện phù hợp trình độ',
      priority: 'NORMAL'
    });
  }

  const weaknessBuckets = new Map();
  for (const errLog of dedupedErrors) {
    const key = `${errLog.skill}:${errLog.toeic_part || 'GENERAL'}`;
    const prev = weaknessBuckets.get(key) || {
      skill: errLog.skill,
      toeicPart: errLog.toeic_part || null,
      errorCount: 0,
      topPattern: formatToeicPartLabel(errLog.error_pattern)
    };
    prev.errorCount += errLog.occurrence_count || 1;
    weaknessBuckets.set(key, prev);
  }

  const weaknessMap = Array.from(weaknessBuckets.values())
    .sort((a, b) => b.errorCount - a.errorCount)
    .slice(0, 6);

  return { dailyMix: dailyMix.slice(0, 3), weaknessMap };
};

const getLearnerDashboard = async (userId) => {
  const uid = Number(userId);
  const accessCtx = await subscriptionGuard.getUserAccessContext(uid);
  const tierWhere = accessCtx.isPro ? {} : { access_tier: 'FREE' };
  const now = new Date();
  const todayWeekdayOffset = (now.getDay() + 6) % 7;
  const totalHeatmapDays = 23 * 7 + todayWeekdayOffset + 1;
  const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (totalHeatmapDays - 1));
  const utcWindowStart = new Date(Date.UTC(windowStart.getFullYear(), windowStart.getMonth(), windowStart.getDate()));
  const todayKey = toLocalDateKey(now);

  const [
    goals,
    distinctAttempts,
    totalsBySkill,
    foundationVocabTotal,
    vocabStatusGroups,
    recentVocabReviews,
    savedNotebookCount,
    speakingPromptTotal,
    writingPromptTotal,
    speakingAttemptedPrompts,
    writingAttemptedPrompts,
    speakingStats,
    writingStats,
    recentSpeaking,
    recentWriting,
    unresolvedErrors,
    dueSrsCount,
    sampleQuestions,
    streakInfo,
    streakHistoryRows,
    attemptAccuracyGroups,
    recentPracticeRows
  ] = await Promise.all([
    prisma.user_study_goals.findUnique({ where: { user_id: uid } }),
    prisma.practice_attempts.findMany({
      where: { user_id: uid, question_id: { not: null } },
      distinct: ['skill', 'question_id'],
      select: { skill: true, question_id: true }
    }),
    prisma.questions.groupBy({
      by: ['skill'],
      where: { is_delete: '0', is_approved: true, ...tierWhere },
      _count: { id: true }
    }),
    prisma.vocabularies.count({
      where: {
        is_delete: '0',
        lesson: { is_delete: '0', ...(accessCtx.isPro ? {} : { access_tier: 'FREE' }) }
      }
    }),
    prisma.user_vocabulary_progress.groupBy({
      by: ['status'],
      where: { user_id: uid, is_delete: '0', vocabularies: { is_delete: '0' } },
      _count: { id: true }
    }),
    prisma.user_vocabulary_progress.findMany({
      where: {
        user_id: uid,
        is_delete: '0',
        last_reviewed_at: { not: null },
        vocabularies: { is_delete: '0' }
      },
      orderBy: { last_reviewed_at: 'desc' },
      take: 5,
      select: {
        vocabulary_id: true,
        status: true,
        repetitions: true,
        interval_days: true,
        next_review_date: true,
        last_reviewed_at: true,
        vocabularies: { select: { id: true, word: true, pos: true, meaning: true } }
      }
    }),
    prisma.user_saved_vocabularies.count({
      where: { user_id: uid, vocabulary: { is_delete: '0' } }
    }),
    prisma.speaking_prompts.count({ where: { is_delete: '0', ...tierWhere } }),
    prisma.writing_prompts.count({ where: { is_delete: '0', ...tierWhere } }),
    prisma.speaking_submissions.findMany({
      where: { user_id: uid, is_delete: '0', prompt_id: { not: null } },
      distinct: ['prompt_id'],
      select: { prompt_id: true }
    }),
    prisma.writing_submissions.findMany({
      where: { user_id: uid, is_delete: '0', prompt_id: { not: null } },
      distinct: ['prompt_id'],
      select: { prompt_id: true }
    }),
    prisma.speaking_submissions.aggregate({
      where: { user_id: uid, is_delete: '0', score: { not: null } },
      _avg: { score: true },
      _count: { id: true }
    }),
    prisma.writing_submissions.aggregate({
      where: { user_id: uid, is_delete: '0', score: { not: null } },
      _avg: { score: true },
      _count: { id: true }
    }),
    prisma.speaking_submissions.findMany({
      where: { user_id: uid, is_delete: '0' },
      orderBy: { created_at: 'desc' },
      take: 4,
      select: {
        id: true,
        score: true,
        duration_seconds: true,
        created_at: true,
        prompt: { select: { title: true, toeic_part: true } }
      }
    }),
    prisma.writing_submissions.findMany({
      where: { user_id: uid, is_delete: '0' },
      orderBy: { created_at: 'desc' },
      take: 4,
      select: {
        id: true,
        title: true,
        score: true,
        word_count: true,
        created_at: true,
        prompt: { select: { title: true, toeic_part: true } }
      }
    }),
    prisma.user_error_logs.findMany({
      where: { user_id: uid, resolved: false },
      orderBy: [{ occurrence_count: 'desc' }, { last_occurred_at: 'desc' }],
      take: 20
    }),
    prisma.user_vocabulary_progress.count({
      where: buildDueReviewWhere(uid, now)
    }),
    prisma.questions.findMany({
      where: { is_delete: '0', is_approved: true, ...tierWhere },
      select: { id: true, skill: true, toeic_part: true, question_text: true, access_tier: true },
      orderBy: { id: 'desc' },
      take: 15
    }),
    analyticsService.getUserStreak(uid),
    prisma.user_streak_history.findMany({
      where: { user_id: uid, study_date: { gte: utcWindowStart } },
      orderBy: { study_date: 'asc' }
    }),
    prisma.practice_attempts.groupBy({
      by: ['skill', 'is_correct'],
      where: { user_id: uid },
      _count: { id: true }
    }),
    prisma.practice_attempts.findMany({
      where: { user_id: uid, created_at: { gte: windowStart } },
      select: { skill: true, toeic_part: true, is_correct: true, created_at: true },
      orderBy: { created_at: 'desc' }
    })
  ]);

  const isMenuEnabled = (menuKey) => accessCtx.isStaff || accessCtx.enabledMenus.includes(menuKey);
  const skillTrack = goals?.skill_track || 'FOUR_SKILLS';
  const avgSpeakingScore = speakingStats._avg?.score != null ? Math.round(speakingStats._avg.score * 10) / 10 : null;
  const avgWritingScore = writingStats._avg?.score != null ? Math.round(writingStats._avg.score * 10) / 10 : null;

  const vocabStats = buildVocabStats(foundationVocabTotal, vocabStatusGroups, recentVocabReviews, dueSrsCount);
  const { skillProgress, totalPracticeAttempts, totalCorrectAttempts } = buildSkillProgress({
    skillTrack,
    isMenuEnabled,
    distinctAttempts,
    totalsBySkill,
    foundationVocabTotal,
    trackedVocabCount: vocabStats.tracked,
    speakingPromptTotal,
    writingPromptTotal,
    speakingAttemptedPrompts,
    writingAttemptedPrompts,
    attemptAccuracyGroups,
    avgSpeakingScore,
    avgWritingScore
  });
  const { streakByDate, weeklyActivity, heatmapDays, recentActivities } = buildActivityTimelines({
    now,
    totalHeatmapDays,
    streakHistoryRows,
    recentPracticeRows,
    recentSpeaking,
    recentWriting,
    isMenuEnabled
  });
  const { dailyMix, weaknessMap } = buildDailyMixAndWeaknesses({
    dueSrsCount,
    unresolvedErrors,
    sampleQuestions,
    isMenuEnabled
  });

  const todayStreak = streakByDate.get(todayKey) || { wordsLearned: 0, studyMinutes: 0 };

  return {
    goal: {
      targetBand: goals?.target_band || 'B1',
      dailyTargetMinutes: goals?.daily_target_minutes || 15,
      dailyWordsTarget: goals?.daily_words_target || 10,
      skillTrack
    },
    accessContext: {
      isPro: accessCtx.isPro,
      planCode: accessCtx.planCode,
      enabledMenus: accessCtx.enabledMenus
    },
    summary: {
      currentStreak: streakInfo.currentStreak || 0,
      longestStreak: streakInfo.longestStreak || 0,
      totalActiveDays: streakInfo.totalActiveDays || 0,
      totalStudyMinutes: streakInfo.totalMinutes || 0,
      todayWords: todayStreak.wordsLearned,
      todayMinutes: todayStreak.studyMinutes,
      totalPracticeAttempts,
      totalCorrectAttempts,
      overallAccuracy:
        totalPracticeAttempts > 0 ? Math.round((totalCorrectAttempts / totalPracticeAttempts) * 100) : 0,
      dueSrsCount,
      vocabTotal: foundationVocabTotal,
      savedNotebookCount,
      avgSpeakingScore,
      speakingCount: speakingStats._count?.id || 0,
      avgWritingScore,
      writingCount: writingStats._count?.id || 0
    },
    vocabStats,
    weeklyActivity,
    heatmapDays,
    recentActivities,
    skillProgress,
    dailyMix,
    weaknessMap
  };
};

module.exports = {
  getLearnerDashboard
};
