const rbacService = require('../services/rbac.service');

const ROLES = Object.freeze({
  USER: 'USER',
  PRO_USER: 'PRO_USER',
  MODERATOR: 'MODERATOR',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN'
});

const STAFF_ADMIN = Object.freeze([ROLES.SUPER_ADMIN, ROLES.ADMIN]);
const STAFF_CONTENT = Object.freeze([ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MODERATOR]);

const sendError = (res, status, code, message) => res.status(status).json({
  success: false,
  error: { code, message },
  timestamp: new Date().toISOString()
});

const requireRole = (...roles) => {
  const allowedRoles = roles.flat();
  return (req, res, next) => {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Yêu cầu xác thực tài khoản');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 403, 'FORBIDDEN', 'Bạn không có quyền truy cập tài nguyên này');
    }

    return next();
  };
};

const requirePermission = (module, action) => {
  return async (req, res, next) => {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Yêu cầu xác thực tài khoản');
    }

    try {
      if (req.user.role === ROLES.SUPER_ADMIN) {
        return next();
      }

      const allowed = await rbacService.hasPermission(req.user.id, module, action);
      if (!allowed) {
        return sendError(res, 403, 'FORBIDDEN', 'Bạn không có quyền truy cập tài nguyên này');
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

module.exports = {
  ROLES,
  STAFF_ADMIN,
  STAFF_CONTENT,
  requireRole,
  requirePermission
};
