const prisma = require('../lib/prisma');
const { sendSuccess } = require('../utils/apiResponse');

exports.getDashboardOverview = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const now = new Date();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const totalLearnedVocab = await prisma.user_vocabulary_progress.count({
      where: {
        user_id: userId,
        is_delete: '0'
      }
    });

    const todayLearnedVocab = await prisma.user_vocabulary_progress.count({
      where: {
        user_id: userId,
        is_delete: '0',
        last_reviewed_at: {
          gte: startOfToday
        }
      }
    });

    const wordsToReviewToday = await prisma.user_vocabulary_progress.count({
      where: {
        user_id: userId,
        is_delete: '0',
        next_review_date: {
          lte: now
        }
      }
    });

    const totalQuestions = await prisma.quiz_results.count({
      where: {
        quiz_sessions: {
          user_id: userId
        },
        is_delete: '0'
      }
    });

    const totalCorrect = await prisma.quiz_results.count({
      where: {
        quiz_sessions: {
          user_id: userId
        },
        is_correct: true,
        is_delete: '0'
      }
    });

    const totalIncorrect = totalQuestions - totalCorrect;
    const accuracy =
      totalQuestions > 0
        ? parseFloat(((totalCorrect / totalQuestions) * 100).toFixed(2))
        : 0;

    const userStreak = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        current_streak: true,
        longest_streak: true
      }
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentQuizResults = await prisma.quiz_results.findMany({
      where: {
        quiz_sessions: {
          user_id: userId
        },
        created_at: {
          gte: sevenDaysAgo
        },
        is_delete: '0'
      },
      select: {
        created_at: true,
        is_correct: true
      },
      orderBy: {
        created_at: 'asc'
      }
    });

    const dailyProgressMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit'
      });
      dailyProgressMap[dateString] = {
        date: dateString,
        questionsAnswered: 0,
        correctAnswers: 0
      };
    }

    recentQuizResults.forEach((result) => {
      if (result.created_at) {
        const dateString = new Date(result.created_at).toLocaleDateString(
          'vi-VN',
          { day: '2-digit', month: '2-digit' }
        );
        if (dailyProgressMap[dateString]) {
          dailyProgressMap[dateString].questionsAnswered += 1;
          if (result.is_correct) {
            dailyProgressMap[dateString].correctAnswers += 1;
          }
        }
      }
    });

    const dailyProgressChart = Object.values(dailyProgressMap);

    const vocabHealthRaw = await prisma.user_vocabulary_progress.groupBy({
      by: ['status'],
      where: {
        user_id: userId,
        is_delete: '0'
      },
      _count: {
        status: true
      }
    });

    const vocabHealthMap = { learning: 0, mastered: 0, warning: 0, expired: 0 };
    vocabHealthRaw.forEach((item) => {
      if (item.status && Object.prototype.hasOwnProperty.call(vocabHealthMap, item.status)) {
        vocabHealthMap[item.status] = item._count.status;
      }
    });
    const vocabHealthTotal = Object.values(vocabHealthMap).reduce((a, b) => a + b, 0);
    const vocabularyHealth = {
      learning: vocabHealthMap.learning,
      mastered: vocabHealthMap.mastered,
      warning: vocabHealthMap.warning,
      expired: vocabHealthMap.expired,
      total: vocabHealthTotal,
      learningPercent: vocabHealthTotal > 0 ? parseFloat(((vocabHealthMap.learning / vocabHealthTotal) * 100).toFixed(1)) : 0,
      masteredPercent: vocabHealthTotal > 0 ? parseFloat(((vocabHealthMap.mastered / vocabHealthTotal) * 100).toFixed(1)) : 0,
      warningPercent: vocabHealthTotal > 0 ? parseFloat(((vocabHealthMap.warning / vocabHealthTotal) * 100).toFixed(1)) : 0,
      expiredPercent: vocabHealthTotal > 0 ? parseFloat(((vocabHealthMap.expired / vocabHealthTotal) * 100).toFixed(1)) : 0
    };

    const dailyCorrectIncorrect = Object.values(dailyProgressMap).map((day) => ({
      date: day.date,
      correct: day.correctAnswers,
      incorrect: day.questionsAnswered - day.correctAnswers
    }));

    const recentlyReviewedRaw = await prisma.user_vocabulary_progress.findMany({
      where: {
        user_id: userId,
        is_delete: '0',
        last_reviewed_at: { not: null }
      },
      orderBy: {
        last_reviewed_at: 'desc'
      },
      take: 5,
      select: {
        id: true,
        status: true,
        repetitions: true,
        ease_factor: true,
        next_review_date: true,
        last_reviewed_at: true,
        vocabularies: {
          select: {
            id: true,
            word: true,
            meaning: true
          }
        }
      }
    });

    const recentlyReviewed = recentlyReviewedRaw.map((item) => ({
      id: item.id,
      vocabularyId: item.vocabularies?.id || null,
      word: item.vocabularies?.word || '',
      meaning: item.vocabularies?.meaning || '',
      status: item.status,
      repetitions: item.repetitions ?? 0,
      easeFactor: item.ease_factor || 2.5,
      nextReviewDate: item.next_review_date,
      lastReviewedAt: item.last_reviewed_at
    }));

    return sendSuccess(res, {
      stats: {
        totalLearnedVocab,
        totalQuestionsCompleted: totalQuestions,
        accuracyPercentage: accuracy,
        currentStreak: userStreak?.current_streak ?? 0,
        longestStreak: userStreak?.longest_streak ?? 0,
        todayLearnedVocab,
        wordsToReviewToday
      },
      charts: {
        compareCorrectIncorrect: {
          correct: totalCorrect,
          incorrect: totalIncorrect
        },
        dailyProgressChart,
        vocabularyHealth,
        dailyCorrectIncorrect
      },
      recentlyReviewed
    });
  } catch (error) {
    return next(error);
  }
};
