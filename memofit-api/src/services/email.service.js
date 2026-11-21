const nodemailer = require('nodemailer');

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value.trim();
};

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

const EMAIL_USER = requireEnv('EMAIL_USER');
const EMAIL_PASS = requireEnv('EMAIL_PASS');
const OTP_TTL_SECONDS = requirePositiveIntEnv('OTP_TTL_SECONDS');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

const sendOtpEmail = async (email, otp, type = 'REGISTER') => {
  const isRegister = type === 'REGISTER';
  const subject = isRegister
    ? 'Mã xác thực đăng ký tài khoản Memofit'
    : 'Mã xác thực đặt lại mật khẩu Memofit';
  const otpTtlMinutes = Math.round(OTP_TTL_SECONDS / 60);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #001e2b; color: #f9fbfa; padding: 24px; margin: 0; }
    .card { max-width: 480px; margin: 0 auto; background: #0a2533; border: 1px solid #1c3b4a; border-radius: 16px; padding: 32px; }
    .badge { display: inline-block; background: #00ed64; color: #001e2b; font-weight: 800; font-size: 14px; padding: 4px 12px; border-radius: 8px; margin-bottom: 20px; }
    .otp-box { background: #001e2b; border: 2px dashed #00ed64; border-radius: 12px; padding: 18px; text-align: center; margin: 24px 0; }
    .otp-code { font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #00ed64; }
    .notice { font-size: 13px; color: #7c8c9a; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">MEMOFIT SECURITY</div>
    <h2 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #ffffff;">${subject}</h2>
    <p style="margin: 0; color: #c1ccd6; font-size: 14px; line-height: 1.5;">Vui lòng sử dụng mã bảo mật gồm 6 chữ số bên dưới để tiếp tục tiến trình xác thực của bạn:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
    </div>
    <p class="notice">Mã OTP có hiệu lực trong vòng ${otpTtlMinutes} phút. Nếu bạn không gửi yêu cầu này, vui lòng bỏ qua thư này hoặc thông báo cho chúng tôi.</p>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: '"Memofit Platform" <no-reply@memofit.vn>',
    to: email,
    subject,
    html
  });
  return true;
};

module.exports = {
  sendOtpEmail
};
