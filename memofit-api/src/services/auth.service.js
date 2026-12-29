const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const jwtService = require('./jwt.service');
const otpService = require('./otp.service');
const subscriptionGuard = require('./subscriptionGuard.service');
const { AppError, conflict, notFound, badRequest } = require('../utils/apiResponse');

const resolveStaffMetadata = (user) => {
  const role = user.role;
  const roleCode = user.admin_role ? user.admin_role.role_code : role;
  const isSuperAdmin = role === 'SUPER_ADMIN' || roleCode === 'SUPER_ADMIN';
  const permissions = isSuperAdmin
    ? ['*']
    : user.admin_role
      ? user.admin_role.admin_permissions.map((p) => `${p.module}.${p.action}`)
      : [];

  return { role, roleCode, isSuperAdmin, permissions };
};

exports.register = async ({ username: rawUsername, email: rawEmail, password }) => {
  const username = rawUsername.trim();
  const email = rawEmail.trim().toLowerCase();

  const existingByEmail = await prisma.users.findUnique({ where: { email } });
  if (existingByEmail && existingByEmail.status !== 'PENDING_VERIFICATION') {
    throw conflict('Tên người dùng hoặc email đã tồn tại');
  }

  const existingByUsername = await prisma.users.findFirst({
    where: {
      username,
      ...(existingByEmail ? { id: { not: existingByEmail.id } } : {})
    }
  });
  if (existingByUsername) {
    throw conflict('Tên người dùng hoặc email đã tồn tại');
  }

  const password_hash = await bcrypt.hash(password, 10);
  const selectFields = {
    id: true,
    username: true,
    email: true,
    role: true,
    status: true,
    created_at: true
  };

  const user = existingByEmail
    ? await prisma.users.update({
        where: { id: existingByEmail.id },
        data: { username, password_hash, status: 'PENDING_VERIFICATION' },
        select: selectFields
      })
    : await prisma.users.create({
        data: {
          username,
          email,
          password_hash,
          status: 'PENDING_VERIFICATION',
          role: 'USER',
          current_streak: 0,
          longest_streak: 0
        },
        select: selectFields
      });

  return { user, isNew: !existingByEmail };
};

exports.login = async ({ email, password }) => {
  const user = await prisma.users.findUnique({
    where: { email },
    include: {
      admin_role: {
        include: {
          admin_permissions: { select: { module: true, action: true } }
        }
      }
    }
  });

  if (!user || user.is_delete === '1') {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không chính xác');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không chính xác');
  }

  if (user.status === 'PENDING_VERIFICATION') {
    throw new AppError(403, 'ACCOUNT_NOT_VERIFIED', 'Tài khoản chưa xác thực email');
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError(403, 'ACCOUNT_DISABLED', 'Tài khoản đã bị vô hiệu hóa');
  }

  await prisma.users.update({
    where: { id: user.id },
    data: { last_login_at: new Date() }
  });

  const { role, roleCode, isSuperAdmin, permissions } = resolveStaffMetadata(user);
  const accessContext = await subscriptionGuard.getUserAccessContext(user.id);
  const tokens = jwtService.generateTokens({
    userId: user.id,
    email: user.email,
    role,
    tokenVersion: user.token_version
  });

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role,
      role_id: user.role_id || null,
      roleCode,
      roleName: user.admin_role ? user.admin_role.name : null,
      isSuperAdmin,
      permissions,
      isPro: accessContext.isPro,
      aiCreditsRemaining: accessContext.aiCreditsRemaining,
      avatar_url: user.avatar_url,
      current_streak: user.current_streak
    },
    ...tokens
  };
};

exports.sendOtp = ({ email, type = 'REGISTER' }) => otpService.sendOtp(email, type);

exports.verifyOtp = ({ email, otp, type = 'REGISTER' }) => otpService.verifyOtp(email, otp, type);

exports.refreshToken = async (token) => {
  if (!token) {
    throw badRequest('Refresh token là bắt buộc');
  }

  const decoded = jwtService.verifyRefreshToken(token);
  if (!decoded || !Number.isInteger(Number(decoded.userId))) {
    throw new AppError(401, 'INVALID_TOKEN', 'Refresh token không hợp lệ hoặc đã hết hạn');
  }

  const user = await prisma.users.findUnique({
    where: { id: Number(decoded.userId) },
    select: { id: true, email: true, role: true, status: true, is_delete: true, token_version: true }
  });

  if (
    !user ||
    user.is_delete === '1' ||
    user.status !== 'ACTIVE' ||
    Number(decoded.tokenVersion ?? 0) !== user.token_version
  ) {
    throw new AppError(401, 'INVALID_TOKEN', 'Token không hợp lệ hoặc đã hết hạn');
  }

  return jwtService.generateTokens({
    userId: user.id,
    email: user.email,
    role: user.role,
    tokenVersion: user.token_version
  });
};

exports.getMe = async (userId) => {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      role_id: true,
      avatar_url: true,
      current_streak: true,
      longest_streak: true,
      admin_role: {
        select: {
          id: true,
          role_code: true,
          name: true,
          admin_permissions: { select: { module: true, action: true } }
        }
      }
    }
  });

  if (!user) {
    throw notFound('Không tìm thấy thông tin người dùng');
  }

  const { role, roleCode, isSuperAdmin, permissions } = resolveStaffMetadata(user);

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role,
    role_id: user.role_id || null,
    roleCode,
    roleName: user.admin_role ? user.admin_role.name : null,
    isSuperAdmin,
    permissions,
    avatar_url: user.avatar_url,
    current_streak: user.current_streak,
    longest_streak: user.longest_streak
  };
};

exports.resetPassword = async ({ email, password, otp }) => {
  await otpService.verifyOtp(email, otp, 'RESET_PASSWORD');

  const user = await prisma.users.findUnique({
    where: { email },
    select: { id: true, status: true, is_delete: true }
  });

  if (!user || user.is_delete === '1' || user.status !== 'ACTIVE') {
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP không chính xác');
  }

  const password_hash = await bcrypt.hash(password, 10);
  await prisma.users.update({
    where: { id: user.id },
    data: { password_hash, token_version: { increment: 1 } }
  });

  await prisma.password_resets.deleteMany({
    where: { email, type: 'RESET_PASSWORD' }
  });

  return { reset: true };
};

exports.logout = async (userId) => {
  await prisma.users.update({
    where: { id: userId },
    data: { token_version: { increment: 1 } }
  });
  return { loggedOut: true };
};
