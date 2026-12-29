const rbacService = require('../services/rbac.service');
const { sendError } = require('../utils/apiResponse');
const {
  ROLES,
  STAFF_ADMIN,
  STAFF_CONTENT,
  isSuperAdminUser,
  isStaffAccount
} = require('../utils/requestContext');

const requireRole = (...roles) => {
  const allowedRoles = roles.flat();
  return (req, res, next) => {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Yêu cầu xác thực tài khoản');
    }

    if (isSuperAdminUser(req.user)) {
      return next();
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
      if (isSuperAdminUser(req.user)) {
        return next();
      }

      if (!isStaffAccount(req.user)) {
        return sendError(res, 403, 'FORBIDDEN', 'Bạn không có quyền truy cập tài nguyên này');
      }

      if (Array.isArray(req.user.permissions) && req.user.role_id) {
        const directAllowed =
          req.user.permissions.includes(`${module}.${action}`) ||
          req.user.permissions.includes(`${module}.ALL`);
        if (!directAllowed) {
          return sendError(res, 403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này');
        }
        return next();
      }

      const allowed = await rbacService.hasPermission(req.user.id, module, action);
      if (!allowed) {
        return sendError(res, 403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này');
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

const requireStaff = (req, res, next) => {
  if (!req.user || !req.user.id) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Yêu cầu xác thực tài khoản');
  }
  if (!isStaffAccount(req.user)) {
    return sendError(res, 403, 'FORBIDDEN', 'Chỉ tài khoản nhân sự mới được truy cập');
  }
  return next();
};

module.exports = {
  ROLES,
  STAFF_ADMIN,
  STAFF_CONTENT,
  isSuperAdminUser,
  isStaffAccount,
  requireRole,
  requirePermission,
  requireStaff
};
