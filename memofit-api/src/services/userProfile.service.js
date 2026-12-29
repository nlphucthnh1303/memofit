const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const subscriptionGuard = require('./subscriptionGuard.service');
const { notFound, badRequest } = require('../utils/apiResponse');

const PASSWORD_SALT_ROUNDS = 10;

exports.getProfile = async (userId) => {
  const uid = Number(userId);
  const [user, accessContext] = await Promise.all([
    prisma.users.findUnique({
      where: { id: uid },
      select: {
        id: true,
        username: true,
        email: true,
        phone_number: true,
        avatar_url: true,
        role: true,
        status: true,
        current_streak: true,
        longest_streak: true,
        created_at: true,
        user_study_goals: true,
        user_subscriptions: {
          where: { status: 'ACTIVE' },
          include: { plan: true },
          take: 1,
          orderBy: { end_date: 'desc' }
        }
      }
    }),
    subscriptionGuard.getUserAccessContext(uid)
  ]);

  if (!user) {
    throw notFound('Không tìm thấy người dùng');
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phoneNumber: user.phone_number,
    avatarUrl: user.avatar_url,
    role: user.role,
    status: user.status,
    isPro: accessContext.isPro,
    aiCreditsRemaining: accessContext.aiCreditsRemaining,
    currentStreak: user.current_streak ?? 0,
    longestStreak: user.longest_streak ?? 0,
    createdAt: user.created_at,
    studyGoals: user.user_study_goals[0] || null,
    activeSubscription: user.user_subscriptions[0] || null
  };
};

exports.updateProfile = async (userId, { username, phoneNumber, avatarUrl }) => {
  return prisma.users.update({
    where: { id: Number(userId) },
    data: {
      ...(username && { username }),
      ...(phoneNumber !== undefined && { phone_number: phoneNumber }),
      ...(avatarUrl !== undefined && { avatar_url: avatarUrl })
    },
    select: {
      id: true,
      username: true,
      email: true,
      phone_number: true,
      avatar_url: true,
      role: true,
      status: true
    }
  });
};

exports.changePassword = async (userId, { currentPassword, newPassword }) => {
  const uid = Number(userId);
  const user = await prisma.users.findFirst({
    where: { id: uid, is_delete: '0' },
    select: { id: true, password_hash: true }
  });

  if (!user) {
    throw notFound('Không tìm thấy người dùng');
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isMatch) {
    throw badRequest('Mật khẩu hiện tại không chính xác');
  }

  const passwordHash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
  await prisma.users.update({
    where: { id: uid },
    data: { password_hash: passwordHash }
  });
};

exports.getStudyGoals = async (userId) => {
  const uid = Number(userId);
  const goals = await prisma.user_study_goals.findUnique({ where: { user_id: uid } });
  return (
    goals || {
      userId: uid,
      daily_target_minutes: 15,
      daily_words_target: 10,
      target_band: 'B1',
      skill_track: 'FOUR_SKILLS'
    }
  );
};

exports.updateStudyGoals = async (userId, { dailyTargetMinutes, dailyWordsTarget, targetBand, skillTrack }) => {
  const uid = Number(userId);
  const updateData = {};
  const createData = { user_id: uid };

  if (dailyTargetMinutes !== undefined) {
    updateData.daily_target_minutes = dailyTargetMinutes;
    createData.daily_target_minutes = dailyTargetMinutes;
  }
  if (dailyWordsTarget !== undefined) {
    updateData.daily_words_target = dailyWordsTarget;
    createData.daily_words_target = dailyWordsTarget;
  }
  if (targetBand !== undefined) {
    updateData.target_band = targetBand;
    createData.target_band = targetBand;
  }
  if (skillTrack !== undefined) {
    updateData.skill_track = skillTrack;
    createData.skill_track = skillTrack;
  }

  return prisma.user_study_goals.upsert({
    where: { user_id: uid },
    update: updateData,
    create: createData
  });
};
