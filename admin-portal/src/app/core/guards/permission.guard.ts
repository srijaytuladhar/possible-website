import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { PermissionService } from '../services/permission.service';
import { PermissionAction, PermissionModule } from '../permissions';

/**
 * Route guard factory backed by the central permission config.
 * Users without the permission who open the URL directly are sent to /forbidden.
 * (The API returns 403 for them as well; this guard only improves the UX.)
 *
 *   { path: 'donations', component: DonationsListComponent, canActivate: [permissionGuard('DONATIONS')] }
 */
export function permissionGuard(module: PermissionModule, action: PermissionAction = 'view'): CanActivateFn & CanMatchFn {
  return () => {
    const permissions = inject(PermissionService);
    const router = inject(Router);
    return permissions.can(module, action)
      ? true
      : router.createUrlTree(['/forbidden'], { queryParams: { module: module.toLowerCase() } });
  };
}
