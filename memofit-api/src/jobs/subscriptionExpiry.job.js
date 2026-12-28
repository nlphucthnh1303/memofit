const prisma = require('../lib/prisma');

const expireOverdueSubscriptions = async (now = new Date()) => {
  return prisma.$transaction(async (tx) => {
    const overdue = await tx.user_subscriptions.findMany({
      where: {
        status: 'ACTIVE',
        end_date: { lte: now }
      },
      select: { id: true, user_id: true }
    });

    if (overdue.length === 0) {
      return { expiredCount: 0, downgradedUserIds: [] };
    }

    const overdueIds = overdue.map((item) => item.id);
    const affectedUserIds = [...new Set(overdue.map((item) => item.user_id))];

    await tx.user_subscriptions.updateMany({
      where: { id: { in: overdueIds } },
      data: { status: 'EXPIRED' }
    });

    const stillActive = await tx.user_subscriptions.findMany({
      where: {
        user_id: { in: affectedUserIds },
        status: 'ACTIVE',
        end_date: { gt: now }
      },
      select: { user_id: true }
    });
    const stillActiveSet = new Set(stillActive.map((item) => item.user_id));
    const toDowngrade = affectedUserIds.filter((uid) => !stillActiveSet.has(uid));

    if (toDowngrade.length > 0) {
      await tx.users.updateMany({
        where: {
          id: { in: toDowngrade },
          role: 'PRO_USER'
        },
        data: { role: 'USER' }
      });
    }

    return {
      expiredCount: overdue.length,
      downgradedUserIds: toDowngrade
    };
  });
};

const startSubscriptionExpiryScheduler = (intervalMs = 15 * 60 * 1000) => {
  expireOverdueSubscriptions().catch(() => {});
  const timer = setInterval(() => {
    expireOverdueSubscriptions().catch(() => {});
  }, intervalMs);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
  return timer;
};

module.exports = {
  expireOverdueSubscriptions,
  startSubscriptionExpiryScheduler
};
