export const STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN', 'MODERATOR'] as const;
export type StaffRole = typeof STAFF_ROLES[number];

export interface StoredAdminSession {
  role: string | null;
  roleId: number | null;
  isSuperAdmin: boolean;
  permissions: string[];
}

const ROUTE_MODULE_RULES: { prefix: string; module: string }[] = [
  { prefix: '/dashboard/executive-analytics', module: 'ANALYTICS' },
  { prefix: '/dashboard/path-setup', module: 'TOEIC_STUDIO' },
  { prefix: '/dashboard/toeic-studio', module: 'TOEIC_STUDIO' },
  { prefix: '/dashboard/vocabulary', module: 'VOCABULARY' },
  { prefix: '/dashboard/question-bank', module: 'QUESTIONS' },
  { prefix: '/dashboard/exams', module: 'EXAMS' },
  { prefix: '/dashboard/curriculum', module: 'CURRICULUM' },
  { prefix: '/dashboard/media', module: 'MEDIA' },
  { prefix: '/dashboard/ai-studio/prompt-templates', module: 'AI_PROMPTS' },
  { prefix: '/dashboard/ai-studio', module: 'AI_STUDIO' },
  { prefix: '/dashboard/crm', module: 'USERS' },
  { prefix: '/dashboard/billing/orders', module: 'ORDERS' },
  { prefix: '/dashboard/billing', module: 'BILLING' },
  { prefix: '/dashboard/roles', module: 'RBAC' },
  { prefix: '/dashboard/settings', module: 'SYSTEM' },
  { prefix: '/dashboard/global-configs', module: 'SYSTEM' }
];

export function getStoredUserSession(): StoredAdminSession {
  if (typeof window === 'undefined') {
    return { role: null, roleId: null, isSuperAdmin: false, permissions: [] };
  }
  const storageType = localStorage.getItem('storage_type');
  const storage = storageType === 'session' ? sessionStorage : localStorage;
  const userLoginStr = storage.getItem('user_login') || localStorage.getItem('user_login') || sessionStorage.getItem('user_login');
  if (!userLoginStr) {
    return { role: null, roleId: null, isSuperAdmin: false, permissions: [] };
  }
  try {
    const parsed = JSON.parse(userLoginStr);
    const user = parsed?.user || parsed?.data?.user || parsed;
    const role: string | null = user?.role || null;
    const roleId: number | null = typeof user?.role_id === 'number' ? user.role_id : null;
    const isSuperAdmin = Boolean(user?.isSuperAdmin || role === 'SUPER_ADMIN' || user?.roleCode === 'SUPER_ADMIN');
    const permissions: string[] = Array.isArray(user?.permissions) ? user.permissions : [];
    return { role, roleId, isSuperAdmin, permissions };
  } catch {
    return { role: null, roleId: null, isSuperAdmin: false, permissions: [] };
  }
}

export function getStoredUserRole(): string | null {
  return getStoredUserSession().role;
}

export function isTokenExpired(token: string | null | undefined): boolean {
  if (!token) return true;
  const parts = String(token).split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const payload = JSON.parse(json);
    if (typeof payload?.exp === 'number') {
      return payload.exp * 1000 <= Date.now();
    }
    return false;
  } catch {
    return true;
  }
}

export function isStaffRole(role: string | null | undefined, roleId?: number | null): boolean {
  if (roleId !== undefined && roleId !== null) {
    return true;
  }
  if (!role) {
    return false;
  }
  return STAFF_ROLES.includes(role as StaffRole);
}

export function requiredModuleForRoute(url: string): string | null {
  const cleanUrl = url.split('?')[0].split('#')[0];
  const matched = ROUTE_MODULE_RULES.find(
    (rule) => cleanUrl === rule.prefix || cleanUrl.startsWith(`${rule.prefix}/`)
  );
  return matched ? matched.module : null;
}

export function isRouteAllowedForSession(session: StoredAdminSession, url: string): boolean {
  if (!isStaffRole(session.role, session.roleId)) {
    return false;
  }
  if (session.isSuperAdmin || session.permissions.includes('*')) {
    return true;
  }
  const cleanUrl = url.split('?')[0].split('#')[0];
  if (
    cleanUrl === '/dashboard' ||
    cleanUrl === '/dashboard/' ||
    cleanUrl === '/dashboard/overview' ||
    cleanUrl === '/dashboard/account'
  ) {
    return true;
  }
  const requiredModule = requiredModuleForRoute(cleanUrl);
  if (!requiredModule) {
    return false;
  }
  return session.permissions.some(
    (perm) => perm === `${requiredModule}.READ` || perm === `${requiredModule}.ALL` || perm.startsWith(`${requiredModule}.`)
  );
}

export function isRouteAllowedForRole(role: string | null | undefined, url: string): boolean {
  const session = getStoredUserSession();
  if (session.role === role) {
    return isRouteAllowedForSession(session, url);
  }
  return isRouteAllowedForSession(
    {
      role: role ?? null,
      roleId: null,
      isSuperAdmin: role === 'SUPER_ADMIN',
      permissions: []
    },
    url
  );
}
