const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  sendOtpSchema,
  verifyOtpSchema,
  resetPasswordSchema
} = require('../validators/auth.validators');
const {
  register,
  login,
  logout,
  sendOtp,
  verifyOtp,
  refreshToken,
  getMe,
  resetPassword
} = require('../controllers/auth.controller');

router.post('/register', validate({ body: registerSchema }), register);
router.post('/login', validate({ body: loginSchema }), login);
router.post('/logout', authMiddleware, logout);
router.post('/refresh', validate({ body: refreshTokenSchema }), refreshToken);
router.get('/me', authMiddleware, getMe);

router.post('/otp/send', validate({ body: sendOtpSchema }), sendOtp);
router.post('/otp/verify', validate({ body: verifyOtpSchema }), verifyOtp);

router.post(
  '/send-register-otp',
  (req, res, next) => {
    if (!req.body) {
      req.body = {};
    }
    if (!req.body.type) {
      req.body.type = 'REGISTER';
    }
    next();
  },
  validate({ body: sendOtpSchema }),
  sendOtp
);

router.post(
  '/send-forgot-otp',
  (req, res, next) => {
    if (!req.body) {
      req.body = {};
    }
    if (!req.body.type) {
      req.body.type = 'RESET_PASSWORD';
    }
    next();
  },
  validate({ body: sendOtpSchema }),
  sendOtp
);

router.post(
  '/verify-otp',
  (req, res, next) => {
    if (!req.body) {
      req.body = {};
    }
    if (req.body.type === 'FORGOT_PASSWORD') {
      req.body.type = 'RESET_PASSWORD';
    }
    next();
  },
  validate({ body: verifyOtpSchema }),
  verifyOtp
);

router.post('/reset-password', validate({ body: resetPasswordSchema }), resetPassword);

module.exports = router;
