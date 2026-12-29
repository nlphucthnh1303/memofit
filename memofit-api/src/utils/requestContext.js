const ROLES = Object.freeze({
  USER: 'USER',
  PRO_USER: 'PRO_USER',
  MODERATOR: 'MODERATOR',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN'
});

const STAFF_ADMIN = Object.freeze([ROLES.SUPER_ADMIN, ROLES.ADMIN]);
const STAFF_CONTENT = Object.freeze([ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MODERATOR]);

const resolveUserId = (req) => Number(req.user?.userId || req.user?.id || 0);

const isSuperAdminUser = (user) => Boolean(
  user && (user.role === ROLES.SUPER_ADMIN || user.isSuperAdmin || user.roleCode === 'SUPER_ADMIN')
);

const isStaffAdmin = (user) => Boolean(
  user && (isSuperAdminUser(user) || user.role === ROLES.ADMIN)
);

const isStaffContent = (user) => Boolean(
  user && (isSuperAdminUser(user) || user.role === ROLES.ADMIN || user.role === ROLES.MODERATOR)
);

const isStaffAccount = (user) => Boolean(
  user && (isStaffContent(user) || Boolean(user.role_id))
);

module.exports = {
  ROLES,
  STAFF_ADMIN,
  STAFF_CONTENT,
  resolveUserId,
  isSuperAdminUser,
  isStaffAdmin,
  isStaffContent,
  isStaffAccount
};
