const { z } = require('zod');

const registerSchema = z.object({
  username: z.string().trim().min(3).max(50),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1)
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().trim().min(1, 'refreshToken không được để trống')
});

const sendOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  type: z.enum(['REGISTER', 'RESET_PASSWORD']).default('REGISTER')
});

const verifyOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/),
  type: z.enum(['REGISTER', 'RESET_PASSWORD']).default('REGISTER')
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/),
  password: z.string().min(6)
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  sendOtpSchema,
  verifyOtpSchema,
  resetPasswordSchema
};
