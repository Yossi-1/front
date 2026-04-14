import { CanActivateFn, Router } from '@angular/router';
import { Authservice } from '../service/authservice';
import { inject } from '@angular/core/primitives/di';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(Authservice);
  
  return authService.isAuthenticated() ? true : router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(Authservice);
  return authService.isAuthenticated() ? router.createUrlTree(['/home']) : true;
}