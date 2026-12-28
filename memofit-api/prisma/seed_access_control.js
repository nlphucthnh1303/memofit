require('dotenv').config();
const path = require('path');
const prisma = require('../src/lib/prisma');
const rolePermissions = require(path.join(__dirname, 'data', 'role-permissions.seed.json'));

async function seedAccessControl() {
  const summary = [];
  for (const [roleCode, modules] of Object.entries(rolePermissions)) {
    const role = await prisma.admin_roles.findUnique({ where: { role_code: roleCode } });
    if (!role) {
      summary.push(`${roleCode}: bỏ qua, chưa có vai trò`);
      continue;
    }
    const rows = Object.entries(modules).flatMap(([module, actions]) =>
      actions.map((action) => ({ role_id: role.id, module, action }))
    );
    const result = await prisma.admin_permissions.createMany({ data: rows, skipDuplicates: true });
    summary.push(`${roleCode}: thêm ${result.count}/${rows.length} quyền`);
  }
  return summary;
}

seedAccessControl()
  .then((summary) => {
    summary.forEach((line) => console.log(line));
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
