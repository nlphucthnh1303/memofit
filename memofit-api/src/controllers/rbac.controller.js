const rbacService = require('../services/rbac.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');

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
    const { role_code, name, description, is_system } = req.body;
    const role = await rbacService.createRole({ role_code, name, description, is_system });
    return sendSuccess(res, role, { status: 201 });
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
