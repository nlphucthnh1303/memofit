const prisma = require('../lib/prisma');
const { badRequest, notFound } = require('../utils/apiResponse');
const { encryptSecret, decryptSecret, maskSecret, isMaskedPlaceholder } = require('../utils/secretCrypto');

const FORBIDDEN_DB_KEYS = new Set(['DATABASE_URL', 'SHADOW_DATABASE_URL', 'DIRECT_URL', 'PGHOST', 'PGUSER', 'PGPASSWORD', 'PGDATABASE']);

const DEFAULT_INTEGRATION_ITEMS = [
  {
    service_code: 'GEMINI',
    service_name: 'Google Gemini AI',
    config_key: 'GEMINI_API_KEY',
    config_value: '',
    is_secret: true,
    is_enabled: true,
    description: 'API key kết nối Google Gemini AI'
  },
  {
    service_code: 'GEMINI',
    service_name: 'Google Gemini AI',
    config_key: 'GEMINI_MODEL_NAME',
    config_value: 'gemini-flash-latest',
    is_secret: false,
    is_enabled: true,
    description: 'Model Gemini mặc định dùng để sinh và chấm bài'
  },
  {
    service_code: 'STRIPE',
    service_name: 'Thanh toán Stripe (Visa / Mastercard)',
    config_key: 'STRIPE_SECRET_KEY',
    config_value: '',
    is_secret: true,
    is_enabled: true,
    description: 'Secret Key (sk_test_... hoặc sk_live_...) từ Stripe Dashboard'
  },
  {
    service_code: 'STRIPE',
    service_name: 'Thanh toán Stripe (Visa / Mastercard)',
    config_key: 'STRIPE_PUBLISHABLE_KEY',
    config_value: '',
    is_secret: false,
    is_enabled: true,
    description: 'Publishable Key (pk_test_... hoặc pk_live_...) từ Stripe Dashboard'
  },
  {
    service_code: 'STRIPE',
    service_name: 'Thanh toán Stripe (Visa / Mastercard)',
    config_key: 'STRIPE_WEBHOOK_SECRET',
    config_value: '',
    is_secret: true,
    is_enabled: true,
    description: 'Signing Secret (whsec_...) dùng để xác thực chữ ký webhook từ Stripe'
  },
  {
    service_code: 'STRIPE',
    service_name: 'Thanh toán Stripe (Visa / Mastercard)',
    config_key: 'STRIPE_WEBHOOK_URL',
    config_value: '',
    is_secret: false,
    is_enabled: true,
    description: 'URL nhận webhook thanh toán từ Stripe'
  },
  {
    service_code: 'SMTP',
    service_name: 'Gửi Email (SMTP)',
    config_key: 'SMTP_HOST',
    config_value: 'smtp.gmail.com',
    is_secret: false,
    is_enabled: true,
    description: 'Máy chủ SMTP gửi email OTP'
  },
  {
    service_code: 'SMTP',
    service_name: 'Gửi Email (SMTP)',
    config_key: 'SMTP_PORT',
    config_value: '587',
    is_secret: false,
    is_enabled: true,
    description: 'Cổng kết nối SMTP'
  },
  {
    service_code: 'SMTP',
    service_name: 'Gửi Email (SMTP)',
    config_key: 'SMTP_USER',
    config_value: '',
    is_secret: false,
    is_enabled: true,
    description: 'Tài khoản email gửi OTP'
  },
  {
    service_code: 'SMTP',
    service_name: 'Gửi Email (SMTP)',
    config_key: 'SMTP_PASS',
    config_value: '',
    is_secret: true,
    is_enabled: true,
    description: 'Mật khẩu ứng dụng SMTP'
  },
  {
    service_code: 'SMTP',
    service_name: 'Gửi Email (SMTP)',
    config_key: 'SMTP_FROM',
    config_value: '"Memofit Platform" <no-reply@memofit.vn>',
    is_secret: false,
    is_enabled: true,
    description: 'Tên và địa chỉ người gửi hiển thị trên email'
  },
  {
    service_code: 'STORAGE',
    service_name: 'Lưu trữ File',
    config_key: 'STORAGE_PROVIDER',
    config_value: 'LOCAL',
    is_secret: false,
    is_enabled: true,
    description: 'Nhà cung cấp lưu trữ tệp (LOCAL, S3, R2)'
  },
  {
    service_code: 'STORAGE',
    service_name: 'Lưu trữ File',
    config_key: 'STORAGE_UPLOAD_DIR',
    config_value: 'uploads',
    is_secret: false,
    is_enabled: true,
    description: 'Thư mục hoặc bucket lưu trữ tệp tải lên'
  },
  {
    service_code: 'STORAGE',
    service_name: 'Lưu trữ File',
    config_key: 'STORAGE_MAX_FILE_SIZE_MB',
    config_value: '10',
    is_secret: false,
    is_enabled: true,
    description: 'Dung lượng tệp tải lên tối đa (MB)'
  },
  {
    service_code: 'STORAGE',
    service_name: 'Lưu trữ File',
    config_key: 'STORAGE_ACCESS_KEY',
    config_value: '',
    is_secret: true,
    is_enabled: true,
    description: 'Khóa truy cập dịch vụ lưu trữ đám mây (nếu dùng S3/R2)'
  },
  {
    service_code: 'SPEECH',
    service_name: 'Giọng nói & Chấm phát âm',
    config_key: 'SPEECH_PROVIDER',
    config_value: 'AZURE_SPEECH',
    is_secret: false,
    is_enabled: true,
    description: 'Dịch vụ chuyển giọng nói thành chữ và chấm phát âm Speaking (AZURE_SPEECH, SPEECHACE, OPENAI_WHISPER)'
  },
  {
    service_code: 'SPEECH',
    service_name: 'Giọng nói & Chấm phát âm',
    config_key: 'SPEECH_API_KEY',
    config_value: '',
    is_secret: true,
    is_enabled: true,
    description: 'API Key dịch vụ chấm phát âm và chuyển giọng nói'
  },
  {
    service_code: 'SPEECH',
    service_name: 'Giọng nói & Chấm phát âm',
    config_key: 'SPEECH_REGION',
    config_value: 'southeastasia',
    is_secret: false,
    is_enabled: true,
    description: 'Region hoặc Endpoint phụ trợ dịch vụ Speech'
  }
];

const ensureNotDatabaseKey = (configKey) => {
  const normalized = String(configKey || '').trim().toUpperCase();
  if (FORBIDDEN_DB_KEYS.has(normalized)) {
    throw badRequest('Kết nối cơ sở dữ liệu được giữ cố định trong tệp môi trường máy chủ, không cấu hình tại đây');
  }
  return normalized;
};

const toMaskedDto = (row) => {
  const plain = row.is_secret ? decryptSecret(row.config_value) : row.config_value;
  return {
    id: row.id,
    service_code: row.service_code,
    service_name: row.service_name,
    config_key: row.config_key,
    config_value: row.is_secret ? maskSecret(plain) : plain,
    has_value: Boolean(plain && plain.length > 0),
    is_secret: row.is_secret,
    is_enabled: row.is_enabled,
    description: row.description,
    updated_at: row.updated_at
  };
};

exports.DEFAULT_INTEGRATION_ITEMS = DEFAULT_INTEGRATION_ITEMS;

exports.listIntegrations = async () => {
  const rows = await prisma.integration_configs.findMany({
    orderBy: [{ service_code: 'asc' }, { id: 'asc' }]
  });
  return rows.map(toMaskedDto);
};

exports.createOrUpdateIntegration = async (rawKey, payload) => {
  const configKey = ensureNotDatabaseKey(rawKey);
  const existing = await prisma.integration_configs.findUnique({
    where: { config_key: configKey }
  });

  const isSecret = payload.is_secret !== undefined ? Boolean(payload.is_secret) : (existing ? existing.is_secret : false);
  const serviceCode = (payload.service_code || existing?.service_code || 'CUSTOM').trim().toUpperCase();
  const serviceName = (payload.service_name || existing?.service_name || serviceCode).trim();
  const isEnabled = payload.is_enabled !== undefined ? Boolean(payload.is_enabled) : (existing ? existing.is_enabled : true);
  const description = payload.description !== undefined ? payload.description : (existing ? existing.description : null);

  let storedValue = existing ? existing.config_value : '';
  if (payload.config_value !== undefined) {
    const incoming = String(payload.config_value);
    if (isSecret) {
      if (incoming === '' && payload.clear_secret === true) {
        storedValue = '';
      } else if (incoming !== '' && !isMaskedPlaceholder(incoming)) {
        storedValue = encryptSecret(incoming);
      }
    } else {
      storedValue = incoming;
    }
  }

  const saved = await prisma.integration_configs.upsert({
    where: { config_key: configKey },
    update: {
      service_code: serviceCode,
      service_name: serviceName,
      config_value: storedValue,
      is_secret: isSecret,
      is_enabled: isEnabled,
      description
    },
    create: {
      service_code: serviceCode,
      service_name: serviceName,
      config_key: configKey,
      config_value: storedValue,
      is_secret: isSecret,
      is_enabled: isEnabled,
      description
    }
  });

  return toMaskedDto(saved);
};

exports.deleteIntegration = async (rawKey) => {
  const configKey = ensureNotDatabaseKey(rawKey);
  const existing = await prisma.integration_configs.findUnique({
    where: { config_key: configKey }
  });
  if (!existing) {
    throw notFound('Không tìm thấy cấu hình tích hợp');
  }
  await prisma.integration_configs.delete({
    where: { config_key: configKey }
  });
  return { deleted: true };
};

exports.getIntegrationValue = async (configKey, envFallbackKey = configKey) => {
  const row = await prisma.integration_configs.findUnique({
    where: { config_key: configKey }
  });
  if (row) {
    if (!row.is_enabled) {
      return '';
    }
    const val = row.is_secret ? decryptSecret(row.config_value) : row.config_value;
    if (val && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  const envVal = envFallbackKey ? process.env[envFallbackKey] : '';
  return envVal ? String(envVal).trim() : '';
};

exports.getServiceConfigs = async (serviceCode) => {
  const rows = await prisma.integration_configs.findMany({
    where: { service_code: serviceCode, is_enabled: true }
  });
  const map = {};
  for (const row of rows) {
    const plain = row.is_secret ? decryptSecret(row.config_value) : row.config_value;
    if (plain && String(plain).trim() !== '') {
      map[row.config_key] = String(plain).trim();
    }
  }
  return map;
};
