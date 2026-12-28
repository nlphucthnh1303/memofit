const configService = require('../services/config.service');
const integrationConfigService = require('../services/integrationConfig.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');

exports.getConfigs = async (req, res, next) => {
  try {
    const isAdmin = req.user && (req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN' || req.user.isSuperAdmin || Boolean(req.user.role_id));
    const configs = await configService.getAllConfigs(!isAdmin);
    return sendSuccess(res, configs);
  } catch (error) {
    return next(error);
  }
};

exports.getIntegrations = async (req, res, next) => {
  try {
    const items = await integrationConfigService.listIntegrations();
    return sendSuccess(res, items);
  } catch (error) {
    return next(error);
  }
};

exports.createIntegration = async (req, res, next) => {
  try {
    const item = await integrationConfigService.createOrUpdateIntegration(req.body.config_key, req.body);
    return sendSuccess(res, item, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateIntegration = async (req, res, next) => {
  try {
    const item = await integrationConfigService.createOrUpdateIntegration(req.params.configKey, req.body);
    return sendSuccess(res, item);
  } catch (error) {
    return next(error);
  }
};

exports.deleteIntegration = async (req, res, next) => {
  try {
    const result = await integrationConfigService.deleteIntegration(req.params.configKey);
    return sendSuccess(res, result);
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
