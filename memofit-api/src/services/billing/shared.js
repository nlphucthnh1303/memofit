const activateUserPlanInTx = async (tx, { userId, planId, durationDays }) => {
  const now = new Date();
  const latestActive = await tx.user_subscriptions.findFirst({
    where: {
      user_id: userId,
      status: 'ACTIVE',
      end_date: { gt: now }
    },
    orderBy: { end_date: 'desc' }
  });
  const baseTime = latestActive ? latestActive.end_date.getTime() : now.getTime();
  const endDate = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000);

  const sub = await tx.user_subscriptions.create({
    data: {
      user_id: userId,
      plan_id: planId,
      start_date: now,
      end_date: endDate,
      status: 'ACTIVE'
    },
    include: { plan: true }
  });

  await tx.users.update({
    where: { id: userId },
    data: { role: 'PRO_USER' }
  });

  return sub;
};

module.exports = {
  activateUserPlanInTx
};
