const rbacService = require('../services/rbac.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');

exports.getCatalog = async (req, res, next) => {
  try {
    const catalog = await rbacService.getCatalog();
    return sendSuccess(res, catalog);
  } catch (error) {
    return next(error);
  }
};

exports.getMyPermissions = async (req, res, next) => {
  try {
    return sendSuccess(res, {
      userId: req.user.id,
      role: req.user.role,
      role_id: req.user.role_id || null,
      roleCode: req.user.roleCode || req.user.role,
      roleName: req.user.roleName || null,
      isSuperAdmin: Boolean(req.user.isSuperAdmin),
      permissions: req.user.isSuperAdmin ? ['*'] : (req.user.permissions || [])
    });
  } catch (error) {
    return next(error);
  }
};

exports.getRoles = async (req, res, next) => {
  try {
    const roles = await rbacService.getAllRoles();
    return sendSuccess(res, roles);
  } catch (error) {
    return next(error);
  }
};

exports.getRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = await rbacService.getRoleById(id);
    if (!role) {
      throw notFound('Không tìm thấy vai trò');
    }
    return sendSuccess(res, role);
  } catch (error) {
    return next(error);
  }
};

exports.createRole = async (req, res, next) => {
  try {
    const { role_code, name, description } = req.body;
    const role = await rbacService.createRole({ role_code, name, description });
    return sendSuccess(res, role, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    const role = await rbacService.updateRole(req.params.id, req.body);
    return sendSuccess(res, role);
  } catch (error) {
    return next(error);
  }
};

exports.deleteRole = async (req, res, next) => {
  try {
    const result = await rbacService.deleteRole(req.params.id);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.updateRolePermissions = async (req, res, next) => {
  try {
    const roleId = req.params.roleId || req.params.id;
    const { permissions } = req.body;
    const updatedRole = await rbacService.updateRolePermissions(roleId, permissions);
    return sendSuccess(res, updatedRole);
  } catch (error) {
    return next(error);
  }
};

exports.updatePlanEntitlements = async (req, res, next) => {
  try {
    const result = await rbacService.updatePlanEntitlements(req.params.planCode, req.body.entitlements || {});
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.updateFeatureState = async (req, res, next) => {
  try {
    const result = await rbacService.updateFeatureState(
      req.params.featureCode,
      req.body?.enabled,
      req.body?.note
    );
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};

exports.createAccountOverride = async (req, res, next) => {
  try {
    const result = await rbacService.createAccountOverride(req.params.userId, req.body);
    return sendSuccess(res, result, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.deleteAccountOverride = async (req, res, next) => {
  try {
    const result = await rbacService.deleteAccountOverride(req.params.userId, req.params.overrideId);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
};
