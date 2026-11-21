const crypto = require('crypto');
const prisma = require('../lib/prisma');
const { sendOtpEmail } = require('./email.service');
const jwtService = require('./jwt.service');
const { AppError } = require('../utils/apiResponse');

const requirePositiveIntEnv = (name) => {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  const val = Number(value.trim());
  if (!Number.isInteger(val) || val <= 0) {
    throw new Error(`Invalid positive integer environment variable: ${name}`);
  }
  return val;
};

const OTP_MAX_ATTEMPTS = requirePositiveIntEnv('OTP_MAX_ATTEMPTS');
const OTP_TTL_SECONDS = requirePositiveIntEnv('OTP_TTL_SECONDS');
const OTP_RESEND_COOLDOWN_SECONDS = requirePositiveIntEnv('OTP_RESEND_COOLDOWN_SECONDS');

const attemptsMap = new Map();

const getAttempts = (key) => {
  const entry = attemptsMap.get(key);
  if (!entry) return 0;
  return typeof entry === 'number' ? entry : (entry.count || 0);
};

const isLocked = (key, record) => {
  const entry = attemptsMap.get(key);
  if (!entry) return false;
  const count = typeof entry === 'number' ? entry : (entry.count || 0);
  if (count < OTP_MAX_ATTEMPTS) return false;
  if (record && entry.lockedAt && new Date(record.created_at).getTime() > new Date(entry.lockedAt).getTime()) {
    attemptsMap.delete(key);
    return false;
  }
  return true;
};

const recordFailedAttempt = (key) => {
  const next = getAttempts(key) + 1;
  if (next >= OTP_MAX_ATTEMPTS) {
    attemptsMap.set(key, { count: next, lockedAt: new Date() });
  } else {
    attemptsMap.set(key, { count: next });
  }
  return next;
};

const sendOtp = async (email, type = 'REGISTER') => {
  const latestReset = await prisma.password_resets.findFirst({
    where: { email, type },
    orderBy: { created_at: 'desc' }
  });

  if (latestReset) {
    const elapsedSeconds = Math.floor((Date.now() - new Date(latestReset.created_at).getTime()) / 1000);
    if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
      const remainingSeconds = Math.min(
        OTP_RESEND_COOLDOWN_SECONDS,
        Math.max(1, OTP_RESEND_COOLDOWN_SECONDS - Math.max(0, elapsedSeconds))
      );
      throw new AppError(429, 'TOO_MANY_REQUESTS', `Vui lòng đợi ${remainingSeconds} giây trước khi yêu cầu mã mới`);
    }
  }

  const user = await prisma.users.findUnique({
    where: { email },
    select: { id: true, status: true, is_delete: true }
  });

  let isEligible = false;
  if (user) {
    if (type === 'REGISTER' && user.status === 'PENDING_VERIFICATION') {
      isEligible = true;
    } else if (type === 'RESET_PASSWORD' && user.is_delete === '0' && user.status === 'ACTIVE') {
      isEligible = true;
    }
  }

  if (!isEligible) {
    return { expiresInSeconds: OTP_TTL_SECONDS };
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

  await prisma.password_resets.deleteMany({
    where: { email, type }
  });

  const record = await prisma.password_resets.create({
    data: {
      email,
      otp,
      type,
      expires_at: expiresAt,
      user_id: user.id
    }
  });

  attemptsMap.delete(`${email}|${type}`);

  try {
    await sendOtpEmail(email, otp, type);
  } catch (error) {
    await prisma.password_resets.delete({
      where: { id: record.id }
    });
    throw new AppError(503, 'EMAIL_UNAVAILABLE', 'Không gửi được email xác thực, vui lòng thử lại sau');
  }

  return { expiresInSeconds: OTP_TTL_SECONDS };
};

const verifyOtp = async (email, otp, type = 'REGISTER') => {
  const key = `${email}|${type}`;

  const record = await prisma.password_resets.findFirst({
    where: { email, type },
    orderBy: { created_at: 'desc' }
  });

  if (isLocked(key, record)) {
    throw new AppError(429, 'OTP_LOCKED', `Nhập sai quá ${OTP_MAX_ATTEMPTS} lần, vui lòng yêu cầu mã mới`);
  }

  if (!record) {
    const nextAttempts = recordFailedAttempt(key);
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      throw new AppError(429, 'OTP_LOCKED', `Nhập sai quá ${OTP_MAX_ATTEMPTS} lần, vui lòng yêu cầu mã mới`);
    }
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP không chính xác');
  }

  if (new Date() > new Date(record.expires_at)) {
    attemptsMap.delete(key);
    await prisma.password_resets.deleteMany({
      where: { email, type }
    });
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP đã hết hạn');
  }

  if (record.otp !== otp) {
    const nextAttempts = recordFailedAttempt(key);
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      await prisma.password_resets.deleteMany({
        where: { email, type }
      });
      throw new AppError(429, 'OTP_LOCKED', `Nhập sai quá ${OTP_MAX_ATTEMPTS} lần, vui lòng yêu cầu mã mới`);
    }
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP không chính xác');
  }

  attemptsMap.delete(key);

  if (type === 'REGISTER') {
    const user = await prisma.users.findUnique({
      where: { email }
    });

    if (!user) {
      throw new AppError(400, 'INVALID_OTP', 'Mã OTP không chính xác');
    }

    const updatedUser = await prisma.users.update({
      where: { id: user.id },
      data: { status: 'ACTIVE' },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatar_url: true,
        current_streak: true
      }
    });

    await prisma.password_resets.deleteMany({
      where: { email, type: 'REGISTER' }
    });

    if (!updatedUser.role) {
      throw new AppError(500, 'INTERNAL_ERROR', 'Lỗi máy chủ nội bộ');
    }

    const role = updatedUser.role;
    const tokens = jwtService.generateTokens({
      userId: updatedUser.id,
      email: updatedUser.email,
      role
    });

    return {
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role,
        avatar_url: updatedUser.avatar_url,
        current_streak: updatedUser.current_streak
      },
      ...tokens
    };
  }

  return { verified: true };
};

module.exports = {
  sendOtp,
  verifyOtp
};
