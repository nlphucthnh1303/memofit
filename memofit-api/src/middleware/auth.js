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
    select: {
      id: true,
      email: true,
      role: true,
      role_id: true,
      status: true,
      is_delete: true,
      token_version: true,
      admin_role: {
        select: {
          id: true,
          role_code: true,
          name: true,
          admin_permissions: {
            select: { module: true, action: true }
          }
        }
      }
    }
  });

  if (
    !account ||
    account.is_delete !== '0' ||
    account.status !== 'ACTIVE' ||
    !account.role ||
    Number(verified.tokenVersion ?? 0) !== account.token_version
  ) {
    return null;
  }

  const roleCode = account.admin_role ? account.admin_role.role_code : account.role;
  const isSuperAdmin = account.role === 'SUPER_ADMIN' || roleCode === 'SUPER_ADMIN';
  const permissions = account.admin_role
    ? account.admin_role.admin_permissions.map((p) => `${p.module}.${p.action}`)
    : [];

  return {
    ...verified,
    id: account.id,
    userId: account.id,
    email: account.email,
    role: account.role,
    role_id: account.role_id,
    roleCode,
    roleName: account.admin_role ? account.admin_role.name : null,
    isSuperAdmin,
    permissions,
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
