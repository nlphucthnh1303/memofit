const prisma = require('../lib/prisma');
const { ROLES } = require('../middleware/rbac.middleware');

const calculateLevel = (count) => {
  if (!count || count <= 0) return 0;
  if (count <= 5) return 1;
  if (count <= 15) return 2;
  if (count <= 30) return 3;
  return 4;
};

const toStudyDate = (date) => new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

const shiftStudyDate = (studyDate, days) => {
  const shifted = new Date(studyDate);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted;
};

exports.getUserStreak = async (userId) => {
  const uid = Number(userId);
  const user = await prisma.users.findUnique({
    where: { id: uid },
    select: {
      id: true,
      username: true,
      current_streak: true,
      longest_streak: true
    }
  });

  const totalActiveDays = await prisma.user_streak_history.count({
    where: { user_id: uid }
  });

  const aggregation = await prisma.user_streak_history.aggregate({
    where: { user_id: uid },
    _sum: {
      words_learned: true,
      study_time_seconds: true
    }
  });

  const today = toStudyDate(new Date());
  const recentActivity = await prisma.user_streak_history.findFirst({
    where: {
      user_id: uid,
      study_date: { gte: shiftStudyDate(today, -1) }
    },
    select: { id: true }
  });

  const totalWords = aggregation._sum.words_learned ?? 0;
  const totalMinutes = Math.round((aggregation._sum.study_time_seconds ?? 0) / 60);
  const storedStreak = user ? user.current_streak ?? 0 : 0;

  return {
    userId: uid,
    username: user ? user.username : '',
    currentStreak: recentActivity ? storedStreak : 0,
    longestStreak: user ? user.longest_streak ?? 0 : 0,
    totalActiveDays,
    totalWords,
    totalMinutes
  };
};

exports.getHeatmapData = async (userId, targetYear) => {
  const uid = Number(userId);
  const year = Number(targetYear) || new Date().getFullYear();
  const startDate = new Date(Date.UTC(year, 0, 1));
  const endDate = new Date(Date.UTC(year, 11, 31));

  const history = await prisma.user_streak_history.findMany({
    where: {
      user_id: uid,
      study_date: {
        gte: startDate,
        lte: endDate
      }
    },
    orderBy: { study_date: 'asc' }
  });

  const records = history.map((h) => {
    const dateStr = h.study_date.toISOString().split('T')[0];
    return {
      date: dateStr,
      count: h.words_learned,
      wordsCount: h.words_learned,
      minutes: Math.round(h.study_time_seconds / 60),
      level: Math.max(1, calculateLevel(h.words_learned))
    };
  });

  return {
    year,
    totalDaysActive: records.length,
    records
  };
};

exports.recordDailyActivity = async (userId, { wordsLearned = 0, studyTimeSeconds = 0 }, client = prisma) => {
  const uid = Number(userId);
  const words = Math.max(0, Number(wordsLearned) >= 0 ? Number(wordsLearned) : 0);
  const seconds = Math.max(0, Number(studyTimeSeconds) >= 0 ? Number(studyTimeSeconds) : 0);
  const today = toStudyDate(new Date());

  const insertion = await client.user_streak_history.createMany({
    data: [{ user_id: uid, study_date: today, words_learned: words, study_time_seconds: seconds }],
    skipDuplicates: true
  });

  if (insertion.count === 0) {
    const updated = await client.user_streak_history.update({
      where: { user_id_study_date: { user_id: uid, study_date: today } },
      data: {
        words_learned: { increment: words },
        study_time_seconds: { increment: seconds }
      }
    });

    const user = await client.users.findUnique({
      where: { id: uid },
      select: { current_streak: true, longest_streak: true }
    });

    return {
      today: updated,
      currentStreak: user ? user.current_streak ?? 0 : 0,
      longestStreak: user ? user.longest_streak ?? 0 : 0
    };
  }

  const yesterdayRecord = await client.user_streak_history.findUnique({
    where: { user_id_study_date: { user_id: uid, study_date: shiftStudyDate(today, -1) } },
    select: { id: true }
  });

  const currentUser = await client.users.findUnique({
    where: { id: uid },
    select: { current_streak: true, longest_streak: true }
  });

  const previousStreak = currentUser ? currentUser.current_streak ?? 0 : 0;
  const previousLongest = currentUser ? currentUser.longest_streak ?? 0 : 0;
  const newStreak = yesterdayRecord ? Math.max(previousStreak, 1) + 1 : 1;
  const newLongest = Math.max(previousLongest, newStreak);

  await client.users.update({
    where: { id: uid },
    data: {
      current_streak: newStreak,
      longest_streak: newLongest
    }
  });

  const created = await client.user_streak_history.findUnique({
    where: { user_id_study_date: { user_id: uid, study_date: today } }
  });

  return {
    today: created,
    currentStreak: newStreak,
    longestStreak: newLongest
  };
};

exports.getExecutiveAnalytics = async () => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    totalActiveLearners,
    totalVocabularies,
    totalExams,
    totalSubscriptions,
    activeSubscriptions,
    totalOrders,
    revenueAggregate,
    recentUsers,
    aiCallsToday,
    aiCallsTotal,
    questionsGrouped
  ] = await Promise.all([
    prisma.users.count({
      where: {
        is_delete: '0',
        role: { in: [ROLES.USER, ROLES.PRO_USER] }
      }
    }),
    prisma.users.count({
      where: {
        status: 'ACTIVE',
        is_delete: '0',
        role: { in: [ROLES.USER, ROLES.PRO_USER] }
      }
    }),
    prisma.vocabularies.count({
      where: { is_delete: '0' }
    }),
    prisma.exams.count({
      where: { is_delete: '0' }
    }),
    prisma.user_subscriptions.count(),
    prisma.user_subscriptions.count({
      where: { status: 'ACTIVE' }
    }),
    prisma.subscription_orders.count(),
    prisma.subscription_orders.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true }
    }),
    prisma.users.findMany({
      where: {
        is_delete: '0',
        role: { in: [ROLES.USER, ROLES.PRO_USER] }
      },
      take: 5,
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        status: true,
        created_at: true
      }
    }),
    prisma.ai_usage_logs.count({
      where: { created_at: { gte: startOfDay } }
    }),
    prisma.ai_usage_logs.count(),
    prisma.questions.groupBy({
      by: ['toeic_part'],
      where: { is_delete: '0' },
      _count: { id: true }
    })
  ]);

  const partOrder = ['PART_1', 'PART_2', 'PART_3', 'PART_4', 'PART_5', 'PART_6', 'PART_7', 'GRAMMAR', 'OTHER'];
  const questionsByPart = questionsGrouped
    .map((row) => ({
      part: row.toeic_part || 'OTHER',
      count: row._count.id
    }))
    .sort((a, b) => {
      const ia = partOrder.indexOf(a.part);
      const ib = partOrder.indexOf(b.part);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  return {
    overview: {
      totalUsers,
      totalActiveLearners,
      totalVocabularies,
      totalExams,
      totalSubscriptions,
      activeSubscriptions,
      totalOrders,
      totalRevenueVnd: revenueAggregate._sum.amount ?? 0,
      aiCallsToday,
      aiCallsTotal,
      questionsByPart
    },
    recentUsers
  };
};

exports.getExecutiveSeries = async (daysParam = 7) => {
  const days = Math.min(90, Math.max(1, Number(daysParam) || 7));
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);

  const [users, paidOrders] = await Promise.all([
    prisma.users.findMany({
      where: {
        is_delete: '0',
        role: { in: [ROLES.USER, ROLES.PRO_USER] },
        created_at: { gte: start, lte: end }
      },
      select: { created_at: true }
    }),
    prisma.subscription_orders.findMany({
      where: {
        status: 'PAID',
        OR: [
          { paid_at: { gte: start, lte: end } },
          { paid_at: null, created_at: { gte: start, lte: end } }
        ]
      },
      select: { amount: true, paid_at: true, created_at: true }
    })
  ]);

  const toDateKey = (value) => {
    const dt = new Date(value);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };
  const buckets = new Map();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = toDateKey(d);
    buckets.set(key, { date: key, newLearners: 0, paidOrders: 0, revenueVnd: 0 });
  }

  for (const user of users) {
    const key = toDateKey(user.created_at);
    const bucket = buckets.get(key);
    if (bucket) bucket.newLearners += 1;
  }

  for (const order of paidOrders) {
    const key = toDateKey(order.paid_at || order.created_at);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.paidOrders += 1;
      bucket.revenueVnd += Number(order.amount || 0);
    }
  }

  return Array.from(buckets.values());
};
