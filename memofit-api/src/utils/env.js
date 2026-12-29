const requirePositiveIntEnv = (name, fallback) => {
  const value = process.env[name];
  if (!value || !value.trim()) {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new Error(`Missing environment variable: ${name}`);
  }
  const val = Number(value.trim());
  if (!Number.isInteger(val) || val <= 0) {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new Error(`Invalid positive integer environment variable: ${name}`);
  }
  return val;
};

module.exports = {
  requirePositiveIntEnv
};
