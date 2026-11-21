const jwt = require('jsonwebtoken');

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value.trim();
};

const requireSecretEnv = (name) => {
  const value = requireEnv(name);
  if (value.length < 32) {
    throw new Error(`Missing or too short environment variable ${name} (minimum 32 characters)`);
  }
  return value;
};

const JWT_SECRET = requireSecretEnv('JWT_SECRET');
const REFRESH_TOKEN_SECRET = requireSecretEnv('REFRESH_TOKEN_SECRET');
const JWT_EXPIRES_IN = requireEnv('JWT_EXPIRES_IN');
const REFRESH_TOKEN_EXPIRES_IN = requireEnv('REFRESH_TOKEN_EXPIRES_IN');
const JWT_ALGORITHM = 'HS256';

if (JWT_SECRET === REFRESH_TOKEN_SECRET) {
  throw new Error('JWT_SECRET and REFRESH_TOKEN_SECRET must be different');
}

exports.generateTokens = (payload) => {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN, algorithm: JWT_ALGORITHM });
  const refreshToken = jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN, algorithm: JWT_ALGORITHM });
  return { accessToken, refreshToken };
};

exports.verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
  } catch (error) {
    return null;
  }
};

exports.verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, REFRESH_TOKEN_SECRET, { algorithms: [JWT_ALGORITHM] });
  } catch (error) {
    return null;
  }
};
