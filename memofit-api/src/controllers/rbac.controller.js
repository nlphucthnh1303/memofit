const rbacService = require('../services/rbac.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');

exports.getCatalog = async (req, res) => {
  const catalog = await rbacService.getCatalog();
  return sendSuccess(res, catalog);
};

exports.getMyPermissions = async (req, res) => {
  return sendSuccess(res, {
    userId: req.user.id,
    role: req.user.role,
    role_id: req.user.role_id || null,
    roleCode: req.user.roleCode || req.user.role,
    roleName: req.user.roleName || null,
    isSuperAdmin: Boolean(req.user.isSuperAdmin),
    permissions: req.user.isSuperAdmin ? ['*'] : req.user.permissions || []
  });
};

exports.getRoles = async (req, res) => {
  const roles = await rbacService.getAllRoles();
  return sendSuccess(res, roles);
};

exports.getRole = async (req, res) => {
  const role = await rbacService.getRoleById(req.params.id);
  if (!role) {
    throw notFound('Không tìm thấy vai trò');
  }
  return sendSuccess(res, role);
};

exports.createRole = async (req, res) => {
  const { role_code, name, description } = req.body;
  const role = await rbacService.createRole({ role_code, name, description });
  return sendSuccess(res, role, { status: 201 });
};

exports.updateRole = async (req, res) => {
  const role = await rbacService.updateRole(req.params.id, req.body);
  return sendSuccess(res, role);
};

exports.deleteRole = async (req, res) => {
  const result = await rbacService.deleteRole(req.params.id);
  return sendSuccess(res, result);
};

exports.updateRolePermissions = async (req, res) => {
  const roleId = req.params.roleId || req.params.id;
  const updatedRole = await rbacService.updateRolePermissions(roleId, req.body.permissions);
  return sendSuccess(res, updatedRole);
};

exports.updatePlanEntitlements = async (req, res) => {
  const result = await rbacService.updatePlanEntitlements(req.params.planCode, req.body.entitlements || {});
  return sendSuccess(res, result);
};

exports.updateFeatureState = async (req, res) => {
  const result = await rbacService.updateFeatureState(
    req.params.featureCode,
    req.body?.enabled,
    req.body?.note
  );
  return sendSuccess(res, result);
};

exports.createAccountOverride = async (req, res) => {
  const result = await rbacService.createAccountOverride(req.params.userId, req.body);
  return sendSuccess(res, result, { status: 201 });
};

exports.deleteAccountOverride = async (req, res) => {
  const result = await rbacService.deleteAccountOverride(req.params.userId, req.params.overrideId);
  return sendSuccess(res, result);
};
