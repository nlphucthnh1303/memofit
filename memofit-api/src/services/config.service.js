const prisma = require('../lib/prisma');
const { notFound, badRequest } = require('../utils/apiResponse');

const FORBIDDEN_DB_KEYS = new Set([
  'DATABASE_URL',
  'SHADOW_DATABASE_URL',
  'DIRECT_URL',
  'PGHOST',
  'PGUSER',
  'PGPASSWORD',
  'PGDATABASE'
]);

exports.FORBIDDEN_DB_KEYS = FORBIDDEN_DB_KEYS;

exports.getAllConfigs = async (onlyPublic = false) => {
  const where = onlyPublic ? { is_public: true } : {};
  return await prisma.system_configurations.findMany({
    where,
    orderBy: { config_key: 'asc' }
  });
};

exports.getConfigByKey = async (configKey) => {
  return await prisma.system_configurations.findUnique({
    where: { config_key: configKey }
  });
};

exports.updateConfig = async (configKey, data) => {
  const normalizedKey = String(configKey || '').trim().toUpperCase();
  if (FORBIDDEN_DB_KEYS.has(normalizedKey)) {
    throw badRequest('Kết nối cơ sở dữ liệu được giữ cố định trong tệp môi trường máy chủ');
  }
  return await prisma.system_configurations.upsert({
    where: { config_key: normalizedKey },
    update: {
      config_value: data.config_value,
      data_type: data.data_type || 'STRING',
      description: data.description !== undefined ? data.description : null,
      is_public: data.is_public !== undefined ? data.is_public : false
    },
    create: {
      config_key: normalizedKey,
      config_value: data.config_value,
      data_type: data.data_type || 'STRING',
      description: data.description !== undefined ? data.description : null,
      is_public: data.is_public !== undefined ? data.is_public : false
    }
  });
};

exports.deleteConfig = async (configKey) => {
  const existing = await prisma.system_configurations.findUnique({
    where: { config_key: configKey }
  });
  if (!existing) {
    throw notFound('Không tìm thấy cấu hình tham số');
  }
  return await prisma.system_configurations.delete({
    where: { config_key: configKey }
  });
};
