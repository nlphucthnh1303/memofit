const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const { ROLES } = require('../middleware/rbac.middleware');
const { sendSuccess, notFound, forbidden, badRequest } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');

const PASSWORD_SALT_ROUNDS = 10;
const ALLOWED_USER_STATUSES = ['ACTIVE', 'BANNED', 'PENDING_VERIFICATION'];

const USER_PUBLIC_SELECT = {
  id: true,
  role_id: true,
  username: true,
  email: true,
  phone_number: true,
  avatar_url: true,
  role: true,
  status: true,
  current_streak: true,
  longest_streak: true,
  last_login_at: true,
  created_at: true,
  updated_at: true,
  is_delete: true
};

const isSuperAdmin = (req) => req.user && req.user.role === ROLES.SUPER_ADMIN;

const canManageTarget = (req, target) => target.role !== ROLES.SUPER_ADMIN || isSuperAdmin(req);

exports.getUsers = async (req, res, next) => {
  try {
    const { page, limit, skip, take } = parsePagination(req.query);
    const where = { is_delete: '0' };
    const [total, users] = await Promise.all([
      prisma.users.count({ where }),
      prisma.users.findMany({
        where,
        skip,
        take,
        select: {
          ...USER_PUBLIC_SELECT,
          user_subscriptions: {
            where: { status: 'ACTIVE' },
            include: { plan: true },
            take: 1
          }
        },
        orderBy: { id: 'desc' }
      })
    ]);
    return sendSuccess(res, users, { meta: buildMeta(page, limit, total) });
  } catch (error) {
    return next(error);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.users.findFirst({
      where: { id, is_delete: '0' },
      select: {
        ...USER_PUBLIC_SELECT,
        user_study_goals: true,
        user_subscriptions: {
          include: { plan: true },
          orderBy: { end_date: 'desc' }
        },
        user_streak_history: {
          take: 10,
          orderBy: { study_date: 'desc' }
        },
        quiz_sessions: {
          take: 5,
          orderBy: { started_at: 'desc' }
        }
      }
    });

    if (!user) {
      throw notFound('Không tìm thấy người dùng');
    }

    return sendSuccess(res, user);
  } catch (error) {
    return next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { username, email, password, role, status, phone_number, avatar_url } = req.body;

    if (role === ROLES.SUPER_ADMIN && !isSuperAdmin(req)) {
      throw forbidden('Chỉ SUPER_ADMIN mới có quyền chỉ định vai trò này');
    }

    if (status !== undefined && !ALLOWED_USER_STATUSES.includes(status)) {
      throw badRequest('Trạng thái người dùng không hợp lệ', [
        { path: 'status', message: 'Trạng thái người dùng không hợp lệ' }
      ]);
    }

    const hashedPassword = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);

    const newUser = await prisma.users.create({
      data: {
        username,
        email,
        password_hash: hashedPassword,
        phone_number: phone_number || null,
        avatar_url: avatar_url || null,
        ...(role !== undefined && { role }),
        ...(status !== undefined && { status })
      },
      select: USER_PUBLIC_SELECT
    });

    return sendSuccess(res, newUser, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const targetUser = await prisma.users.findFirst({
      where: { id, is_delete: '0' },
      select: { id: true, role: true }
    });

    if (!targetUser) {
      throw notFound('Không tìm thấy người dùng');
    }

    if (!canManageTarget(req, targetUser)) {
      throw forbidden('Không có quyền chỉnh sửa tài khoản SUPER_ADMIN');
    }

    const { username, email, role, status, phone_number, avatar_url, current_streak, longest_streak } = req.body;

    if (role === ROLES.SUPER_ADMIN && !isSuperAdmin(req)) {
      throw forbidden('Chỉ SUPER_ADMIN mới có quyền nâng cấp thành SUPER_ADMIN');
    }

    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (status !== undefined) updateData.status = status;
    if (phone_number !== undefined) updateData.phone_number = phone_number;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;
    if (current_streak !== undefined) updateData.current_streak = current_streak;
    if (longest_streak !== undefined) updateData.longest_streak = longest_streak;

    const updated = await prisma.users.update({
      where: { id },
      data: updateData,
      select: USER_PUBLIC_SELECT
    });

    return sendSuccess(res, updated);
  } catch (error) {
    return next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const targetUser = await prisma.users.findFirst({
      where: { id, is_delete: '0' },
      select: { id: true, role: true }
    });

    if (!targetUser) {
      throw notFound('Không tìm thấy người dùng');
    }

    if (!canManageTarget(req, targetUser)) {
      throw forbidden('Không có quyền vô hiệu hóa tài khoản SUPER_ADMIN');
    }

    await prisma.users.update({
      where: { id },
      data: { is_delete: '1' }
    });

    return sendSuccess(res, { message: 'Vô hiệu hóa người dùng thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.resetUserData = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);

    await prisma.$transaction(async (tx) => {
      const userCollections = await tx.collections.findMany({
        where: { user_id: userId },
        select: { id: true }
      });
      const collectionIds = userCollections.map((c) => c.id);

      await tx.user_vocabulary_progress.deleteMany({
        where: { user_id: userId }
      });

      await tx.user_path_progress.deleteMany({
        where: { user_id: userId }
      });

      await tx.user_streak_history.deleteMany({
        where: { user_id: userId }
      });

      await tx.user_study_goals.deleteMany({
        where: { user_id: userId }
      });

      await tx.quiz_results.deleteMany({
        where: {
          quiz_sessions: {
            user_id: userId
          }
        }
      });

      await tx.quiz_sessions.deleteMany({
        where: { user_id: userId }
      });

      if (collectionIds.length > 0) {
        await tx.vocabularies.deleteMany({
          where: {
            collection_id: { in: collectionIds }
          }
        });
      }

      await tx.collections.deleteMany({
        where: { user_id: userId }
      });

      await tx.password_resets.deleteMany({
        where: { user_id: userId }
      });

      await tx.users.deleteMany({
        where: { id: userId }
      });
    });

    return sendSuccess(res, {
      message: 'Xóa toàn bộ dữ liệu học tập thành công. Tài khoản đã được thiết lập lại.'
    });
  } catch (error) {
    return next(error);
  }
};

const subscriptionGuard = require('../services/subscriptionGuard.service');

exports.getProfile = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const [user, accessContext] = await Promise.all([
      prisma.users.findUnique({
        where: { id: userId },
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
      subscriptionGuard.getUserAccessContext(userId)
    ]);

    if (!user) {
      throw notFound('Không tìm thấy người dùng');
    }

    const activeSubscription = user.user_subscriptions[0] || null;

    return sendSuccess(res, {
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
      activeSubscription
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const { username, phoneNumber, avatarUrl } = req.body;
    const updated = await prisma.users.update({
      where: { id: userId },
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
    return sendSuccess(res, updated);
  } catch (error) {
    return next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const userId = Number(req.user.id || req.user.userId);
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.users.findFirst({
      where: { id: userId, is_delete: '0' },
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
      where: { id: userId },
      data: { password_hash: passwordHash }
    });

    return sendSuccess(res, null, { message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    return next(error);
  }
};

exports.getStudyGoals = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    let goals = await prisma.user_study_goals.findUnique({
      where: { user_id: userId }
    });
    if (!goals) {
      goals = {
        userId,
        daily_target_minutes: 15,
        daily_words_target: 10,
        target_band: 'B1'
      };
    }
    return sendSuccess(res, goals);
  } catch (error) {
    return next(error);
  }
};

exports.updateStudyGoals = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId || req.user.id);
    const { dailyTargetMinutes, dailyWordsTarget, targetBand } = req.body;

    const updateData = {};
    const createData = { user_id: userId };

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

    const upserted = await prisma.user_study_goals.upsert({
      where: { user_id: userId },
      update: updateData,
      create: createData
    });

    return sendSuccess(res, upserted);
  } catch (error) {
    return next(error);
  }
};
