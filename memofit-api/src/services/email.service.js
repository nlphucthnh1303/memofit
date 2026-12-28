const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const integrationConfigService = require('./integrationConfig.service');

const LOGO_PATH = path.resolve(__dirname, '../assets/logo-mark.png');

const requirePositiveIntEnv = (name, fallback) => {
  const value = process.env[name];
  if (!value || !value.trim()) {
    return fallback;
  }
  const val = Number(value.trim());
  if (!Number.isInteger(val) || val <= 0) {
    return fallback;
  }
  return val;
};

const OTP_TTL_SECONDS = requirePositiveIntEnv('OTP_TTL_SECONDS', 300);

const resolveMailTransportConfig = async () => {
  const host = (await integrationConfigService.getIntegrationValue('SMTP_HOST', 'SMTP_HOST')) || 'smtp.gmail.com';
  const portRaw = await integrationConfigService.getIntegrationValue('SMTP_PORT', 'SMTP_PORT');
  const port = Number.isInteger(Number(portRaw)) && Number(portRaw) > 0 ? Number(portRaw) : 587;
  const user = await integrationConfigService.getIntegrationValue('SMTP_USER', 'EMAIL_USER');
  const pass = await integrationConfigService.getIntegrationValue('SMTP_PASS', 'EMAIL_PASS');
  const from =
    (await integrationConfigService.getIntegrationValue('SMTP_FROM', 'SMTP_FROM')) ||
    '"Memofit Platform" <no-reply@memofit.vn>';

  if (!user || !pass) {
    throw new Error('Missing SMTP configuration (SMTP_USER / SMTP_PASS)');
  }

  return { host, port, user, pass, from };
};

const sendOtpEmail = async (email, otp, type = 'REGISTER') => {
  const { host, port, user, pass, from } = await resolveMailTransportConfig();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  const isRegister = type === 'REGISTER';
  const subject = isRegister
    ? 'Xác thực đăng ký tài khoản Memofit'
    : 'Đặt lại mật khẩu Memofit';
  const description = isRegister
    ? 'Chúng tôi đã nhận được yêu cầu đăng ký tài khoản với mã xác thực bên dưới. Vui lòng nhập mã này vào màn hình đăng ký trên trình duyệt của bạn.'
    : 'Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu với mã xác thực bên dưới. Vui lòng nhập mã này vào màn hình khôi phục mật khẩu trên trình duyệt của bạn.';
  const otpTtlMinutes = Math.round(OTP_TTL_SECONDS / 60);
  const currentYear = new Date().getFullYear();

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f6f6; color: #18282a; padding: 32px 16px; margin: 0;">
  <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border: 1px solid #dde3e2; border-radius: 12px; padding: 40px 32px; text-align: center;">
    <div style="margin-bottom: 24px;">
      <img src="cid:memofit-logo" alt="Memofit" width="36" height="36" style="display: inline-block; vertical-align: middle; width: 36px; height: 36px; border-radius: 10px; object-fit: cover; margin-right: 10px;" />
      <span style="display: inline-block; vertical-align: middle; font-size: 20px; font-weight: 700; color: #18282a; letter-spacing: -0.01em;">Memofit</span>
    </div>
    <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 700; color: #18282a;">${subject}</h2>
    <p style="margin: 0 auto 24px; max-width: 400px; color: #45575a; font-size: 14px; line-height: 1.6;">${description}</p>
    <div style="background-color: #e3f3f2; border: 1px solid #c3cdcb; border-radius: 10px; padding: 22px 16px; margin: 0 auto 24px; text-align: center;">
      <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #137a75;">${otp}</div>
    </div>
    <p style="margin: 0 auto 28px; max-width: 420px; font-size: 13px; color: #64767a; line-height: 1.6;">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này. Mã xác thực có hiệu lực trong vòng ${otpTtlMinutes} phút.</p>
    <div style="border-top: 1px solid #dde3e2; margin: 0 0 20px;"></div>
    <p style="margin: 0 0 8px; font-size: 12px; color: #64767a;">Memofit — Nền tảng luyện thi TOEIC &amp; từ vựng thông minh.</p>
    <p style="margin: 0; font-size: 11px; color: #64767a;">&copy; ${currentYear} Memofit. All rights reserved.</p>
  </div>
</body>
</html>`;

  const attachments = fs.existsSync(LOGO_PATH)
    ? [{ filename: 'logo-mark.png', path: LOGO_PATH, cid: 'memofit-logo' }]
    : [];

  await transporter.sendMail({
    from,
    to: email,
    subject,
    html,
    attachments
  });
  return true;
};

module.exports = {
  sendOtpEmail,
  resolveMailTransportConfig
};
