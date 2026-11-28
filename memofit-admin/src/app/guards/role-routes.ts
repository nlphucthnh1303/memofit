export const STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN', 'MODERATOR'] as const;
export type StaffRole = typeof STAFF_ROLES[number];

export const ROLE_ALLOWED_ROUTE_PREFIXES: Record<string, string[]> = {
  ADMIN: [
    '/dashboard/overview',
    '/dashboard/toeic-studio',
    '/dashboard/roles',
    '/dashboard/global-configs',
    '/dashboard/curriculum',
    '/dashboard/ai-studio',
    '/dashboard/question-bank',
    '/dashboard/media',
    '/dashboard/exams',
    '/dashboard/billing',
    '/dashboard/crm',
    '/dashboard/executive-analytics',
    '/dashboard/vocabulary',
    '/dashboard/settings'
  ],
  SUPER_ADMIN: [
    '/dashboard/overview',
    '/dashboard/toeic-studio',
    '/dashboard/roles',
    '/dashboard/global-configs',
    '/dashboard/curriculum',
    '/dashboard/ai-studio',
    '/dashboard/question-bank',
    '/dashboard/media',
    '/dashboard/exams',
    '/dashboard/billing',
    '/dashboard/crm',
    '/dashboard/executive-analytics',
    '/dashboard/vocabulary',
    '/dashboard/settings'
  ],
  MODERATOR: [
    '/dashboard/overview',
    '/dashboard/toeic-studio',
    '/dashboard/curriculum',
    '/dashboard/ai-studio',
    '/dashboard/question-bank',
    '/dashboard/media',
    '/dashboard/exams',
    '/dashboard/vocabulary',
    '/dashboard/settings'
  ]
};

export function getStoredUserRole(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const storageType = localStorage.getItem('storage_type');
  const storage = storageType === 'session' ? sessionStorage : localStorage;
  const userLoginStr = storage.getItem('user_login') || localStorage.getItem('user_login') || sessionStorage.getItem('user_login');
  if (!userLoginStr) {
    return null;
  }
  try {
    const parsed = JSON.parse(userLoginStr);
    return parsed?.user?.role || parsed?.data?.user?.role || parsed?.role || null;
  } catch {
    return null;
  }
}

export function isStaffRole(role: string | null | undefined): boolean {
  if (!role) {
    return false;
  }
  return STAFF_ROLES.includes(role as StaffRole);
}

export function isRouteAllowedForRole(role: string | null | undefined, url: string): boolean {
  if (!role || !isStaffRole(role)) {
    return false;
  }
  const cleanUrl = url.split('?')[0].split('#')[0];
  if (cleanUrl === '/dashboard' || cleanUrl === '/dashboard/') {
    return true;
  }
  const allowedPrefixes = ROLE_ALLOWED_ROUTE_PREFIXES[role];
  if (!allowedPrefixes) {
    return false;
  }
  return allowedPrefixes.some(prefix => cleanUrl === prefix || cleanUrl.startsWith(prefix + '/'));
}
