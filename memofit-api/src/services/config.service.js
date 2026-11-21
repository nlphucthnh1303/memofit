const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');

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
  return await prisma.system_configurations.upsert({
    where: { config_key: configKey },
    update: {
      config_value: data.config_value,
      data_type: data.data_type || 'STRING',
      description: data.description !== undefined ? data.description : null,
      is_public: data.is_public !== undefined ? data.is_public : false
    },
    create: {
      config_key: configKey,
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
