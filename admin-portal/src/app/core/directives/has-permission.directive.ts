import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { PermissionService } from '../services/permission.service';
import { PermissionAction, PermissionModule } from '../permissions';

/**
 * Structural directive: renders its content only when the current user's role
 * has the permission.
 *
 *   <a *hasPermission="'DONATIONS'" routerLink="/donations">Donations</a>
 *   <button *hasPermission="'QUERIES'; action: 'delete'">Delete</button>
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private permissions = inject(PermissionService);

  readonly hasPermission = input.required<PermissionModule>();
  readonly hasPermissionAction = input<PermissionAction>('view');

  private rendered = false;

  constructor() {
    effect(() => {
      const allowed = this.permissions.can(this.hasPermission(), this.hasPermissionAction());
      if (allowed && !this.rendered) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.rendered = true;
      } else if (!allowed && this.rendered) {
        this.viewContainer.clear();
        this.rendered = false;
      }
    });
  }
}
