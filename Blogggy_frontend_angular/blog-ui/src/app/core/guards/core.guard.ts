// src/app/core/guards/core.guard.ts
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);

  if (localStorage.getItem('token')) {
    return true; // allow navigation
  } else {
    router.navigate(['/login']); // redirect if not logged in
    return false;
  }
};
