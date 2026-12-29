const prisma = require('../lib/prisma');

const FEATURE_STATES_CONFIG_KEY = 'FEATURE_STATES';

const readFeatureStates = async (tx = prisma) => {
  const row = await tx.system_configurations.findUnique({
    where: { config_key: FEATURE_STATES_CONFIG_KEY }
  });
  if (!row || !row.config_value) {
    return {};
  }
  try {
    const parsed = JSON.parse(row.config_value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

module.exports = {
  FEATURE_STATES_CONFIG_KEY,
  readFeatureStates
};
