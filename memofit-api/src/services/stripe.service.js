const Stripe = require('stripe');
const integrationConfigService = require('./integrationConfig.service');
const { AppError } = require('../utils/apiResponse');

const getStripeClient = async () => {
  const secretKey = await integrationConfigService.getIntegrationValue('STRIPE_SECRET_KEY', 'STRIPE_SECRET_KEY');
  if (!secretKey) {
    throw new AppError(503, 'STRIPE_UNAVAILABLE', 'Dịch vụ thanh toán Stripe chưa được cấu hình');
  }
  return new Stripe(secretKey);
};

const createCheckoutSession = async ({ orderCode, amount, planName, planCode, customerEmail, successUrl, cancelUrl }) => {
  const stripe = await getStripeClient();
  return await stripe.checkout.sessions.create({
    mode: 'payment',
    ...(customerEmail ? { customer_email: customerEmail } : {}),
    line_items: [
      {
        price_data: {
          currency: 'vnd',
          product_data: {
            name: planName || `Memofit ${planCode}`
          },
          unit_amount: Math.round(Number(amount))
        },
        quantity: 1
      }
    ],
    client_reference_id: String(orderCode),
    metadata: {
      orderCode: String(orderCode),
      planCode: String(planCode || '')
    },
    success_url: successUrl,
    cancel_url: cancelUrl
  });
};

const verifyWebhookEvent = async (rawBody, signature) => {
  const stripe = await getStripeClient();
  const webhookSecret = await integrationConfigService.getIntegrationValue('STRIPE_WEBHOOK_SECRET', 'STRIPE_WEBHOOK_SECRET');
  if (!webhookSecret) {
    throw new AppError(503, 'STRIPE_UNAVAILABLE', 'Stripe Webhook Secret chưa được cấu hình');
  }
  return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
};

const retrieveCheckoutSession = async (sessionId) => {
  const stripe = await getStripeClient();
  return await stripe.checkout.sessions.retrieve(sessionId);
};

module.exports = {
  getStripeClient,
  createCheckoutSession,
  verifyWebhookEvent,
  retrieveCheckoutSession
};
