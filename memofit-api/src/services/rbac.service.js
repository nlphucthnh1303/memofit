const prisma = require('../lib/prisma');
const { notFound, badRequest, conflict, forbidden } = require('../utils/apiResponse');
const entitlementService = require('./entitlement.service');

exports.getCatalog = entitlementService.getCatalog;
exports.updatePlanEntitlements = entitlementService.updatePlanEntitlements;
exports.updateFeatureState = entitlementService.updateFeatureState;
exports.createAccountOverride = entitlementService.createAccountOverride;
exports.deleteAccountOverride = entitlementService.deleteAccountOverride;

exports.getAllRoles = async () => {
  return prisma.admin_roles.findMany({
    include: { admin_permissions: true },
    orderBy: { id: 'asc' }
  });
};

exports.getRoleById = async (id) => {
  return prisma.admin_roles.findUnique({
    where: { id: Number(id) },
    include: { admin_permissions: true }
  });
};

exports.createRole = async (data) => {
  const roleCode = data.role_code.trim().toUpperCase();
  if (roleCode === 'USER' || roleCode === 'PRO_USER') {
    throw badRequest('Mã vai trò này dành riêng cho học viên');
  }
  const existing = await prisma.admin_roles.findUnique({
    where: { role_code: roleCode }
  });
  if (existing) {
    throw conflict('Mã vai trò đã tồn tại');
  }
  return prisma.admin_roles.create({
    data: {
      role_code: roleCode,
      name: data.name.trim(),
      description: data.description !== undefined ? data.description : null,
      is_system: false
    },
    include: { admin_permissions: true }
  });
};

exports.updateRole = async (id, data) => {
  const parsedId = Number(id);
  const existing = await prisma.admin_roles.findUnique({ where: { id: parsedId } });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }
  if (existing.role_code === 'SUPER_ADMIN' || existing.is_system) {
    throw forbidden('Không thể chỉnh sửa vai trò hệ thống mặc định');
  }
  return prisma.admin_roles.update({
    where: { id: parsedId },
    data: {
      ...(data.name !== undefined && { name: data.name.trim() }),
      ...(data.description !== undefined && { description: data.description })
    },
    include: { admin_permissions: true }
  });
};

exports.deleteRole = async (id) => {
  const parsedId = Number(id);
  const existing = await prisma.admin_roles.findUnique({
    where: { id: parsedId },
    include: { _count: { select: { users: true } } }
  });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }
  if (existing.role_code === 'SUPER_ADMIN' || existing.is_system) {
    throw forbidden('Không thể xóa vai trò hệ thống mặc định');
  }
  if (existing._count.users > 0) {
    throw conflict('Vai trò đang được gán cho nhân viên, vui lòng chuyển vai trò trước khi xóa');
  }
  await prisma.admin_roles.delete({ where: { id: parsedId } });
  return { deleted: true };
};

exports.updateRolePermissions = async (roleId, permissions) => {
  const parsedRoleId = Number(roleId);
  const existing = await prisma.admin_roles.findUnique({ where: { id: parsedRoleId } });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }
  if (existing.role_code === 'SUPER_ADMIN') {
    throw forbidden('Vai trò Super Admin luôn có toàn quyền và không thể chỉnh sửa');
  }

  await prisma.$transaction(async (tx) => {
    await tx.admin_permissions.deleteMany({ where: { role_id: parsedRoleId } });
    if (permissions && permissions.length > 0) {
      const seen = new Set();
      const data = [];
      for (const p of permissions) {
        const key = `${p.module}.${p.action}`;
        if (!seen.has(key)) {
          seen.add(key);
          data.push({ role_id: parsedRoleId, module: p.module, action: p.action });
        }
      }
      if (data.length > 0) {
        await tx.admin_permissions.createMany({ data });
      }
    }
  });

  return exports.getRoleById(parsedRoleId);
};

exports.hasPermission = async (userId, module, action) => {
  const user = await prisma.users.findUnique({
    where: { id: Number(userId) },
    include: {
      admin_role: { include: { admin_permissions: true } }
    }
  });

  if (!user || user.is_delete !== '0' || user.status !== 'ACTIVE') {
    return false;
  }

  if (user.role === 'SUPER_ADMIN' || (user.admin_role && user.admin_role.role_code === 'SUPER_ADMIN')) {
    return true;
  }

  if (!user.admin_role) {
    return false;
  }

  return user.admin_role.admin_permissions.some(
    (p) => p.module === module && (p.action === action || p.action === 'ALL')
  );
};
