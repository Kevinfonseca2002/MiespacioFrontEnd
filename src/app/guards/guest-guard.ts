import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(Auth);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  const user = authService.getUser();

  if (user?.role === 'admin' || user?.role === 'architect') {
    router.navigate(['/profile']);
    return false;
  }

  router.navigate(['/requestedQuotes']);
  return false;
};
