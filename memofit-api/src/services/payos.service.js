const { PayOS } = require("@payos/node");

const clientId = process.env.PAYOS_CLIENT_ID;
const apiKey = process.env.PAYOS_API_KEY;
const checksumKey = process.env.PAYOS_CHECKSUM_KEY;

if (!clientId || !apiKey || !checksumKey) {
  throw new Error("Missing required PayOS environment variables: PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY");
}

const payos = new PayOS({ clientId, apiKey, checksumKey });

const createPaymentLink = async ({ orderCode, amount, description, returnUrl, cancelUrl }) => {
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
  return await payos.webhooks.verify(webhookBody);
};

module.exports = {
  createPaymentLink,
  verifyPaymentWebhook,
  payos
};
