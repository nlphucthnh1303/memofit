import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { getStoredUserRole, isStaffRole, isTokenExpired } from './role-routes';

export const autoLoginGuard: CanActivateFn = () => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const storageType = localStorage.getItem('storage_type');
  const storage = storageType === 'session' ? sessionStorage : localStorage;
  const userLoginStr = storage.getItem('user_login');
  const isOtpVerify = storage.getItem('is_otp_verified') === 'true';
  const role = getStoredUserRole();

  if (userLoginStr) {
    try {
      const parsedData = JSON.parse(userLoginStr);
      const token = parsedData?.token || parsedData?.accessToken || parsedData?.data?.accessToken || localStorage.getItem('access_token');

      if (!isStaffRole(role) || isTokenExpired(token)) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_login');
        localStorage.removeItem('storage_type');
        sessionStorage.removeItem('user_login');
        return true;
      }

      if (token && isOtpVerify) {
        router.navigate(['/dashboard/overview']);
        return false;
      }
    } catch {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_login');
      localStorage.removeItem('storage_type');
      sessionStorage.removeItem('user_login');
    }
  }
  return true;
};
