const plan = require('./billing/plan.service');
const checkout = require('./billing/checkout.service');
const subscriptionAdmin = require('./billing/subscriptionAdmin.service');
const activationCode = require('./billing/activationCode.service');

module.exports = {
  ...plan,
  ...checkout,
  ...subscriptionAdmin,
  ...activationCode
};
