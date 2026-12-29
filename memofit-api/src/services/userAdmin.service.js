const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const otpService = require('./otp.service');
const { notFound, forbidden, badRequest } = require('../utils/apiResponse');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { ROLES, isSuperAdminUser } = require('../utils/requestContext');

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
  is_delete: true,
  admin_role: {
    select: { id: true, role_code: true, name: true }
  }
};

const canManageTarget = (requester, target) =>
  target.role !== ROLES.SUPER_ADMIN || isSuperAdminUser(requester);

exports.getUsers = async (query = {}) => {
  const { page, limit, skip, take } = parsePagination(query);
  const where = { is_delete: '0' };

  if (query.status) {
    where.status = String(query.status).trim().toUpperCase();
  }
  if (query.role && String(query.role).trim()) {
    where.role = String(query.role).trim().toUpperCase();
  } else if (query.type === 'STAFF') {
    where.OR = [
      { role: { in: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'] } },
      { role_id: { not: null } }
    ];
  } else if (query.type === 'LEARNER') {
    where.role = { in: ['USER', 'PRO_USER'] };
    where.role_id = null;
  }

  if (query.plan_code && String(query.plan_code).trim()) {
    const planCode = String(query.plan_code).trim().toUpperCase();
    where.user_subscriptions =
      planCode === 'NONE'
        ? { none: { status: 'ACTIVE' } }
        : { some: { status: 'ACTIVE', plan: { plan_code: planCode } } };
  }

  if (query.joined_days && /^\d+$/.test(String(query.joined_days))) {
    const days = Number(query.joined_days);
    if (days > 0) {
      where.created_at = { gte: new Date(Date.now() - days * 86400000) };
    }
  }

  if (query.role_id && /^\d+$/.test(String(query.role_id))) {
    where.role_id = Number(query.role_id);
  }

  if (query.search && String(query.search).trim()) {
    const term = String(query.search).trim();
    where.AND = [
      ...(where.AND || []),
      {
        OR: [
          { username: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } }
        ]
      }
    ];
  }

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

  return { users, meta: buildMeta(page, limit, total) };
};

exports.getUserById = async (id) => {
  const user = await prisma.users.findFirst({
    where: { id: Number(id), is_delete: '0' },
    select: {
      ...USER_PUBLIC_SELECT,
      user_study_goals: true,
      user_subscriptions: {
        include: { plan: true },
        orderBy: { end_date: 'desc' }
      },
      user_streak_history: { take: 10, orderBy: { study_date: 'desc' } },
      quiz_sessions: { take: 5, orderBy: { started_at: 'desc' } }
    }
  });

  if (!user) {
    throw notFound('Không tìm thấy người dùng');
  }

  return user;
};

exports.createUser = async (requester, body) => {
  const { username, email, password, role, role_id, status, phone_number, avatar_url } = body;
  let resolvedRole = role;
  let resolvedRoleId = role_id !== undefined ? role_id : null;

  if (resolvedRoleId !== null && resolvedRoleId !== undefined) {
    const assignedRole = await prisma.admin_roles.findUnique({ where: { id: Number(resolvedRoleId) } });
    if (!assignedRole) {
      throw badRequest('Vai trò được chọn không tồn tại');
    }
    if (assignedRole.role_code === 'SUPER_ADMIN') {
      if (!isSuperAdminUser(requester)) {
        throw forbidden('Chỉ SUPER_ADMIN mới có quyền chỉ định vai trò này');
      }
      resolvedRole = ROLES.SUPER_ADMIN;
    } else {
      resolvedRole = ROLES.ADMIN;
    }
  } else if (resolvedRole === ROLES.SUPER_ADMIN) {
    if (!isSuperAdminUser(requester)) {
      throw forbidden('Chỉ SUPER_ADMIN mới có quyền chỉ định vai trò này');
    }
    const superRole = await prisma.admin_roles.findUnique({ where: { role_code: 'SUPER_ADMIN' } });
    if (superRole) {
      resolvedRoleId = superRole.id;
    }
  }

  if (status !== undefined && !ALLOWED_USER_STATUSES.includes(status)) {
    throw badRequest('Trạng thái người dùng không hợp lệ', [
      { path: 'status', message: 'Trạng thái người dùng không hợp lệ' }
    ]);
  }

  const hashedPassword = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);

  return prisma.users.create({
    data: {
      username,
      email,
      password_hash: hashedPassword,
      phone_number: phone_number || null,
      avatar_url: avatar_url || null,
      ...(resolvedRole !== undefined && { role: resolvedRole }),
      ...(resolvedRoleId !== undefined && { role_id: resolvedRoleId }),
      ...(status !== undefined && { status })
    },
    select: USER_PUBLIC_SELECT
  });
};

exports.updateUser = async (requester, id, body) => {
  const uid = Number(id);
  const targetUser = await prisma.users.findFirst({
    where: { id: uid, is_delete: '0' },
    select: { id: true, role: true, role_id: true, status: true }
  });
  if (!targetUser) {
    throw notFound('Không tìm thấy người dùng');
  }
  if (!canManageTarget(requester, targetUser)) {
    throw forbidden('Không có quyền chỉnh sửa tài khoản SUPER_ADMIN');
  }

  const { username, email, role, role_id, status, phone_number, avatar_url, current_streak, longest_streak } = body;
  const updateData = {};
  if (username !== undefined) updateData.username = username;
  if (email !== undefined) updateData.email = email;
  if (status !== undefined) updateData.status = status;
  if (phone_number !== undefined) updateData.phone_number = phone_number;
  if (avatar_url !== undefined) updateData.avatar_url = avatar_url;
  if (current_streak !== undefined) updateData.current_streak = current_streak;
  if (longest_streak !== undefined) updateData.longest_streak = longest_streak;

  if (role_id !== undefined) {
    if (role_id === null) {
      updateData.role_id = null;
      if (role !== undefined) updateData.role = role;
    } else {
      const assignedRole = await prisma.admin_roles.findUnique({ where: { id: Number(role_id) } });
      if (!assignedRole) {
        throw badRequest('Vai trò được chọn không tồn tại');
      }
      if (assignedRole.role_code === 'SUPER_ADMIN' && !isSuperAdminUser(requester)) {
        throw forbidden('Chỉ SUPER_ADMIN mới có quyền nâng cấp thành SUPER_ADMIN');
      }
      updateData.role_id = assignedRole.id;
      updateData.role = assignedRole.role_code === 'SUPER_ADMIN' ? ROLES.SUPER_ADMIN : ROLES.ADMIN;
    }
  } else if (role !== undefined) {
    if (role === ROLES.SUPER_ADMIN && !isSuperAdminUser(requester)) {
      throw forbidden('Chỉ SUPER_ADMIN mới có quyền nâng cấp thành SUPER_ADMIN');
    }
    updateData.role = role;
    if (role === ROLES.USER || role === ROLES.PRO_USER) {
      updateData.role_id = null;
    }
  }

  const shouldRevokeTokens =
    (status !== undefined && status !== 'ACTIVE') ||
    (updateData.role_id !== undefined && updateData.role_id !== targetUser.role_id) ||
    (updateData.role !== undefined && updateData.role !== targetUser.role);

  if (shouldRevokeTokens) {
    updateData.token_version = { increment: 1 };
  }

  return prisma.users.update({
    where: { id: uid },
    data: updateData,
    select: USER_PUBLIC_SELECT
  });
};

exports.deleteUser = async (requester, id) => {
  const uid = Number(id);
  const targetUser = await prisma.users.findFirst({
    where: { id: uid, is_delete: '0' },
    select: { id: true, role: true }
  });
  if (!targetUser) {
    throw notFound('Không tìm thấy người dùng');
  }
  if (!canManageTarget(requester, targetUser)) {
    throw forbidden('Không có quyền vô hiệu hóa tài khoản SUPER_ADMIN');
  }

  await prisma.users.update({ where: { id: uid }, data: { is_delete: '1' } });
};

exports.sendUserPasswordReset = async (requester, id) => {
  const uid = Number(id);
  const targetUser = await prisma.users.findFirst({
    where: { id: uid, is_delete: '0' },
    select: { id: true, email: true, role: true, status: true }
  });
  if (!targetUser) {
    throw notFound('Không tìm thấy người dùng');
  }
  if (!canManageTarget(requester, targetUser)) {
    throw forbidden('Không có quyền đặt lại mật khẩu cho tài khoản SUPER_ADMIN');
  }
  if (targetUser.status !== 'ACTIVE') {
    throw badRequest('Chỉ có thể gửi email đặt lại mật khẩu cho tài khoản đang hoạt động');
  }

  return otpService.sendOtp(targetUser.email, 'RESET_PASSWORD');
};
