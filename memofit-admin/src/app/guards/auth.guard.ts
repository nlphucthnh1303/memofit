import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { getStoredUserRole, isRouteAllowedForRole, isStaffRole } from './role-routes';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const token = localStorage.getItem('access_token');
  const userLoginStr = localStorage.getItem('user_login') || sessionStorage.getItem('user_login');
  const role = getStoredUserRole();

  if (!token || !userLoginStr || !isStaffRole(role)) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_login');
    localStorage.removeItem('storage_type');
    sessionStorage.removeItem('user_login');
    router.navigate(['/login']);
    return false;
  }

  const targetUrl = state.url || '/dashboard/overview';
  if (!isRouteAllowedForRole(role, targetUrl)) {
    router.navigate(['/dashboard/overview']);
    return false;
  }

  return true;
};
