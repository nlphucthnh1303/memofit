const configService = require('../services/config.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');

exports.getConfigs = async (req, res, next) => {
  try {
    const isAdmin = req.user && (req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN');
    const configs = await configService.getAllConfigs(!isAdmin);
    return sendSuccess(res, configs);
  } catch (error) {
    return next(error);
  }
};

exports.getConfigByKey = async (req, res, next) => {
  try {
    const { configKey } = req.params;
    const config = await configService.getConfigByKey(configKey);
    if (!config) {
      throw notFound('Không tìm thấy cấu hình tham số');
    }
    return sendSuccess(res, config);
  } catch (error) {
    return next(error);
  }
};

exports.updateConfig = async (req, res, next) => {
  try {
    const { configKey } = req.params;
    const { config_value, data_type, description, is_public } = req.body;
    const updated = await configService.updateConfig(configKey, {
      config_value: String(config_value),
      data_type,
      description,
      is_public
    });
    return sendSuccess(res, updated);
  } catch (error) {
    return next(error);
  }
};

exports.deleteConfig = async (req, res, next) => {
  try {
    const { configKey } = req.params;
    await configService.deleteConfig(configKey);
    return sendSuccess(res, { message: 'Đã xóa cấu hình thành công' });
  } catch (error) {
    return next(error);
  }
};
