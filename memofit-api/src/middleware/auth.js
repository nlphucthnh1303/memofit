const prisma = require('../lib/prisma');
const jwtService = require('../services/jwt.service');
const { sendError } = require('../utils/apiResponse');

const sendUnauthorized = (res, code, message) => sendError(res, 401, code, message);

const extractBearerToken = (req) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) {
    return null;
  }
  const [scheme, token] = authHeader.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) {
    return null;
  }
  return token;
};

const resolveUser = async (token) => {
  const verified = jwtService.verifyAccessToken(token);
  if (!verified || !Number.isInteger(Number(verified.userId))) {
    return null;
  }

  const account = await prisma.users.findUnique({
    where: { id: Number(verified.userId) },
    select: { id: true, email: true, role: true, status: true, is_delete: true }
  });

  if (!account || account.is_delete !== '0' || account.status !== 'ACTIVE' || !account.role) {
    return null;
  }

  return {
    ...verified,
    id: account.id,
    userId: account.id,
    email: account.email,
    role: account.role,
    status: account.status
  };
};

const auth = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return sendUnauthorized(res, 'UNAUTHORIZED', 'Yêu cầu token xác thực hợp lệ');
  }

  try {
    const user = await resolveUser(token);
    if (!user) {
      return sendUnauthorized(res, 'INVALID_TOKEN', 'Token không hợp lệ hoặc đã hết hạn');
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

const optionalAuth = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return next();
  }

  try {
    const user = await resolveUser(token);
    if (user) {
      req.user = user;
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = auth;
module.exports.auth = auth;
module.exports.optionalAuth = optionalAuth;
