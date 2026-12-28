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

const hashOtp = (email, type, otp) => {
  const pepper = process.env.JWT_SECRET || '';
  return crypto
    .createHmac('sha256', pepper)
    .update(`${email.trim().toLowerCase()}|${type}|${otp}`)
    .digest('hex');
};

const safeHashEqual = (storedHash, candidateHash) => {
  if (!storedHash || !candidateHash) {
    return false;
  }
  const left = Buffer.from(storedHash, 'utf8');
  const right = Buffer.from(candidateHash, 'utf8');
  if (left.length !== right.length) {
    return false;
  }
  return crypto.timingSafeEqual(left, right);
};

const sendOtp = async (rawEmail, type = 'REGISTER') => {
  const email = rawEmail.trim().toLowerCase();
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
  const otpHash = hashOtp(email, type, otp);
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

  await prisma.password_resets.deleteMany({
    where: { email, type }
  });

  const record = await prisma.password_resets.create({
    data: {
      email,
      otp: otpHash,
      type,
      expires_at: expiresAt,
      user_id: user.id,
      failed_attempts: 0,
      locked_at: null
    }
  });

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

const verifyOtp = async (rawEmail, otp, type = 'REGISTER') => {
  const email = rawEmail.trim().toLowerCase();
  const record = await prisma.password_resets.findFirst({
    where: { email, type },
    orderBy: { created_at: 'desc' }
  });

  if (!record) {
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP không chính xác');
  }

  if (record.locked_at || record.failed_attempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError(429, 'OTP_LOCKED', `Nhập sai quá ${OTP_MAX_ATTEMPTS} lần, vui lòng yêu cầu mã mới`);
  }

  if (new Date() > new Date(record.expires_at)) {
    await prisma.password_resets.deleteMany({
      where: { email, type }
    });
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP đã hết hạn');
  }

  const candidateHash = hashOtp(email, type, otp);
  if (!safeHashEqual(record.otp, candidateHash)) {
    const nextAttempts = record.failed_attempts + 1;
    const isNowLocked = nextAttempts >= OTP_MAX_ATTEMPTS;
    await prisma.password_resets.update({
      where: { id: record.id },
      data: {
        failed_attempts: nextAttempts,
        ...(isNowLocked ? { locked_at: new Date() } : {})
      }
    });
    if (isNowLocked) {
      throw new AppError(429, 'OTP_LOCKED', `Nhập sai quá ${OTP_MAX_ATTEMPTS} lần, vui lòng yêu cầu mã mới`);
    }
    throw new AppError(400, 'INVALID_OTP', 'Mã OTP không chính xác');
  }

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
        token_version: true,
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
      role,
      tokenVersion: updatedUser.token_version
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
  verifyOtp,
  hashOtp
};
