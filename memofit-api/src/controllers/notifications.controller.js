const prisma = require('../lib/prisma');
const { sendSuccess } = require('../utils/apiResponse');

exports.getDueReviews = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const now = new Date();

    const dueItems = await prisma.user_vocabulary_progress.findMany({
      where: {
        user_id: userId,
        is_delete: '0',
        next_review_date: {
          lte: now
        }
      },
      select: {
        vocabulary_id: true,
        interval_days: true,
        ease_factor: true,
        next_review_date: true,
        status: true,
        vocabularies: {
          select: {
            word: true,
            meaning: true,
            collections: {
              select: {
                title: true
              }
            }
          }
        }
      },
      orderBy: {
        next_review_date: 'asc'
      }
    });

    const notifications = dueItems.map((item) => ({
      vocabularyId: item.vocabulary_id,
      word: item.vocabularies?.word || '',
      meaning: item.vocabularies?.meaning || '',
      collectionTitle: item.vocabularies?.collections?.title || 'N/A',
      intervalDays: item.interval_days,
      easeFactor: item.ease_factor,
      nextReviewDate: item.next_review_date,
      status: item.status
    }));

    return sendSuccess(res, notifications, { meta: { total: notifications.length } });
  } catch (error) {
    return next(error);
  }
};
