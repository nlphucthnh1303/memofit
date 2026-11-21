const prisma = require('../lib/prisma');
const { notFound } = require('../utils/apiResponse');

exports.getAllRoles = async () => {
  return await prisma.admin_roles.findMany({
    include: {
      admin_permissions: true
    },
    orderBy: { id: 'asc' }
  });
};

exports.getRoleById = async (id) => {
  return await prisma.admin_roles.findUnique({
    where: { id: Number(id) },
    include: {
      admin_permissions: true
    }
  });
};

exports.createRole = async (data) => {
  return await prisma.admin_roles.create({
    data: {
      role_code: data.role_code,
      name: data.name,
      description: data.description !== undefined ? data.description : null,
      is_system: data.is_system !== undefined ? data.is_system : false
    }
  });
};

exports.updateRolePermissions = async (roleId, permissions) => {
  const parsedRoleId = Number(roleId);
  const existing = await prisma.admin_roles.findUnique({
    where: { id: parsedRoleId }
  });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }

  await prisma.admin_permissions.deleteMany({
    where: { role_id: parsedRoleId }
  });

  if (permissions && permissions.length > 0) {
    const data = permissions.map((p) => ({
      role_id: parsedRoleId,
      module: p.module,
      action: p.action
    }));

    await prisma.admin_permissions.createMany({
      data
    });
  }

  return await this.getRoleById(parsedRoleId);
};

exports.hasPermission = async (userId, module, action) => {
  const user = await prisma.users.findUnique({
    where: { id: Number(userId) },
    include: {
      admin_role: {
        include: {
          admin_permissions: true
        }
      }
    }
  });

  if (!user || !user.admin_role) {
    return false;
  }

  if (user.admin_role.role_code === 'SUPER_ADMIN') {
    return true;
  }

  return user.admin_role.admin_permissions.some(
    (p) => p.module === module && (p.action === action || p.action === 'ALL')
  );
};
