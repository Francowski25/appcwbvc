import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export function normalizeRole(role?: string | null): string {
  if (!role) return '';
  return role
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const user = authService.currentUser();
    const userRole = normalizeRole(user?.role);
    const allowed = allowedRoles.map(normalizeRole);

    if (!userRole) {
      authService.logout();
      return false;
    }

    if (allowed.includes(userRole)) {
      return true;
    }

    if (userRole === 'vendedor') {
      router.navigate(['/seller']);
    } else if (userRole === 'quimico') {
      router.navigate(['/seller/inventory/current-stock']);
    } else if (userRole === 'administrador') {
      router.navigate(['/admin']);
    } else {
      authService.logout();
    }

    return false;
  };
};
