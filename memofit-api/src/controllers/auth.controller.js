const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const jwtService = require('../services/jwt.service');
const otpService = require('../services/otp.service');
const { sendSuccess, sendError, AppError } = require('../utils/apiResponse');

const register = async (req, res, next) => {
  try {
    const username = req.body.username.trim();
    const email = req.body.email.trim().toLowerCase();
    const { password } = req.body;

    const existingByEmail = await prisma.users.findUnique({
      where: { email }
    });

    if (existingByEmail && existingByEmail.status !== 'PENDING_VERIFICATION') {
      return sendError(res, 409, 'CONFLICT', 'Tên người dùng hoặc email đã tồn tại');
    }

    const existingByUsername = await prisma.users.findFirst({
      where: {
        username,
        ...(existingByEmail ? { id: { not: existingByEmail.id } } : {})
      }
    });

    if (existingByUsername) {
      return sendError(res, 409, 'CONFLICT', 'Tên người dùng hoặc email đã tồn tại');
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
          data: {
            username,
            password_hash,
            status: 'PENDING_VERIFICATION'
          },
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

    return sendSuccess(res, { user }, { status: existingByEmail ? 200 : 201 });
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.users.findUnique({
      where: { email },
      include: {
        admin_role: {
          include: {
            admin_permissions: {
              select: { module: true, action: true }
            }
          }
        }
      }
    });

    if (!user || user.is_delete === '1') {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không chính xác');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không chính xác');
    }

    if (user.status === 'PENDING_VERIFICATION') {
      return sendError(res, 403, 'ACCOUNT_NOT_VERIFIED', 'Tài khoản chưa xác thực email');
    }

    if (user.status !== 'ACTIVE') {
      return sendError(res, 403, 'ACCOUNT_DISABLED', 'Tài khoản đã bị vô hiệu hóa');
    }

    await prisma.users.update({
      where: { id: user.id },
      data: { last_login_at: new Date() }
    });

    const role = user.role;
    const roleCode = user.admin_role ? user.admin_role.role_code : role;
    const isSuperAdmin = role === 'SUPER_ADMIN' || roleCode === 'SUPER_ADMIN';
    const permissions = isSuperAdmin
      ? ['*']
      : (user.admin_role ? user.admin_role.admin_permissions.map((p) => `${p.module}.${p.action}`) : []);
    const subscriptionGuard = require('../services/subscriptionGuard.service');
    const accessContext = await subscriptionGuard.getUserAccessContext(user.id);
    const tokens = jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role,
      tokenVersion: user.token_version
    });

    return sendSuccess(res, {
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
    });
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const sendOtp = async (req, res, next) => {
  try {
    const { email, type = 'REGISTER' } = req.body;
    const result = await otpService.sendOtp(email, type);
    return sendSuccess(res, result);
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp, type = 'REGISTER' } = req.body;
    const result = await otpService.verifyOtp(email, otp, type);
    return sendSuccess(res, result);
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Refresh token là bắt buộc');
    }

    const decoded = jwtService.verifyRefreshToken(token);
    if (!decoded || !Number.isInteger(Number(decoded.userId))) {
      return sendError(res, 401, 'INVALID_TOKEN', 'Refresh token không hợp lệ hoặc đã hết hạn');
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
      return sendError(res, 401, 'INVALID_TOKEN', 'Token không hợp lệ hoặc đã hết hạn');
    }

    const role = user.role;
    const tokens = jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role,
      tokenVersion: user.token_version
    });

    return sendSuccess(res, tokens);
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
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
            admin_permissions: {
              select: { module: true, action: true }
            }
          }
        }
      }
    });

    if (!user) {
      return sendError(res, 404, 'NOT_FOUND', 'Không tìm thấy thông tin người dùng');
    }

    const role = user.role;
    const roleCode = user.admin_role ? user.admin_role.role_code : role;
    const isSuperAdmin = role === 'SUPER_ADMIN' || roleCode === 'SUPER_ADMIN';
    const permissions = isSuperAdmin
      ? ['*']
      : (user.admin_role ? user.admin_role.admin_permissions.map((p) => `${p.module}.${p.action}`) : []);

    return sendSuccess(res, {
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
    });
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, password, otp } = req.body;

    await otpService.verifyOtp(email, otp, 'RESET_PASSWORD');

    const user = await prisma.users.findUnique({
      where: { email },
      select: { id: true, status: true, is_delete: true }
    });

    if (!user || user.is_delete === '1' || user.status !== 'ACTIVE') {
      return sendError(res, 400, 'INVALID_OTP', 'Mã OTP không chính xác');
    }

    const password_hash = await bcrypt.hash(password, 10);
    await prisma.users.update({
      where: { id: user.id },
      data: { password_hash, token_version: { increment: 1 } }
    });

    await prisma.password_resets.deleteMany({
      where: { email, type: 'RESET_PASSWORD' }
    });

    return sendSuccess(res, { reset: true });
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await prisma.users.update({
      where: { id: req.user.id },
      data: { token_version: { increment: 1 } }
    });
    return sendSuccess(res, { loggedOut: true });
  } catch (error) {
    if (error instanceof AppError || (error && error.name === 'AppError')) {
      return sendError(res, error.status, error.code, error.message, error.details);
    }
    return next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  sendOtp,
  verifyOtp,
  refreshToken,
  getMe,
  resetPassword
};
