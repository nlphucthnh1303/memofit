const configService = require('../services/config.service');
const integrationConfigService = require('../services/integrationConfig.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');
const { isStaffAccount } = require('../utils/requestContext');

exports.getConfigs = async (req, res) => {
  const configs = await configService.getAllConfigs(!isStaffAccount(req.user));
  return sendSuccess(res, configs);
};

exports.getIntegrations = async (req, res) => {
  const items = await integrationConfigService.listIntegrations();
  return sendSuccess(res, items);
};

exports.createIntegration = async (req, res) => {
  const item = await integrationConfigService.createOrUpdateIntegration(req.body.config_key, req.body);
  return sendSuccess(res, item, { status: 201 });
};

exports.updateIntegration = async (req, res) => {
  const item = await integrationConfigService.createOrUpdateIntegration(req.params.configKey, req.body);
  return sendSuccess(res, item);
};

exports.deleteIntegration = async (req, res) => {
  const result = await integrationConfigService.deleteIntegration(req.params.configKey);
  return sendSuccess(res, result);
};

exports.getConfigByKey = async (req, res) => {
  const config = await configService.getConfigByKey(req.params.configKey);
  if (!config) {
    throw notFound('Không tìm thấy cấu hình tham số');
  }
  return sendSuccess(res, config);
};

exports.updateConfig = async (req, res) => {
  const { config_value, data_type, description, is_public } = req.body;
  const updated = await configService.updateConfig(req.params.configKey, {
    config_value: String(config_value),
    data_type,
    description,
    is_public
  });
  return sendSuccess(res, updated);
};

exports.deleteConfig = async (req, res) => {
  await configService.deleteConfig(req.params.configKey);
  return sendSuccess(res, { message: 'Đã xóa cấu hình thành công' });
};
