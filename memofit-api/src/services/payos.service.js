const { PayOS } = require('@payos/node');
const integrationConfigService = require('./integrationConfig.service');
const { AppError } = require('../utils/apiResponse');

const getPayosClient = async () => {
  const clientId = await integrationConfigService.getIntegrationValue('PAYOS_CLIENT_ID', 'PAYOS_CLIENT_ID');
  const apiKey = await integrationConfigService.getIntegrationValue('PAYOS_API_KEY', 'PAYOS_API_KEY');
  const checksumKey = await integrationConfigService.getIntegrationValue('PAYOS_CHECKSUM_KEY', 'PAYOS_CHECKSUM_KEY');

  if (!clientId || !apiKey || !checksumKey) {
    throw new AppError(503, 'PAYOS_UNAVAILABLE', 'Dịch vụ thanh toán PayOS chưa được cấu hình đầy đủ');
  }

  return new PayOS({ clientId, apiKey, checksumKey });
};

const createPaymentLink = async ({ orderCode, amount, description, returnUrl, cancelUrl }) => {
  const payos = await getPayosClient();
  const paymentData = {
    orderCode,
    amount,
    description,
    returnUrl,
    cancelUrl
  };

  return await payos.paymentRequests.create(paymentData);
};

const verifyPaymentWebhook = async (webhookBody) => {
  const payos = await getPayosClient();
  return await payos.webhooks.verify(webhookBody);
};

const getPaymentLinkInfo = async (orderCode) => {
  const payos = await getPayosClient();
  return await payos.paymentRequests.get(Number(orderCode));
};

module.exports = {
  createPaymentLink,
  verifyPaymentWebhook,
  getPaymentLinkInfo,
  getPayosClient
};
