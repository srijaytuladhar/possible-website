import { Injectable, computed, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { PermissionAction, PermissionModule, roleHasPermission } from '../permissions';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private authService = inject(AuthService);

  /** Current role as a signal, so templates/directives update on login, logout or profile refresh. */
  readonly role = computed(() => this.authService.currentUser()?.role ?? null);

  can(module: PermissionModule, action: PermissionAction = 'view'): boolean {
    return roleHasPermission(this.role(), module, action);
  }

  canAny(modules: PermissionModule[], action: PermissionAction = 'view'): boolean {
    return modules.some(m => this.can(m, action));
  }
}
