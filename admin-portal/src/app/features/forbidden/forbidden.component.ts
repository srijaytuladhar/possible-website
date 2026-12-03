import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="card forbidden-card">
      <div class="code">403</div>
      <h1>Access denied</h1>
      <p>
        Your role does not have access to
        @if (moduleName) { <strong>{{ moduleName }}</strong> } @else { this page }.
        Contact a Super Admin if you need access.
      </p>
      <a routerLink="/dashboard" class="btn btn-primary">Back to dashboard</a>
    </div>
  `,
  styles: [`
    .forbidden-card { max-width: 520px; margin: 4rem auto; padding: 2.5rem; text-align: center; display: flex; flex-direction: column; gap: 0.75rem; align-items: center; }
    .code { font-size: 3rem; font-weight: 800; color: var(--primary-pink, #e11d48); line-height: 1; }
    h1 { font-size: 1.375rem; font-weight: 700; color: var(--text-main); }
    p { color: var(--text-muted); font-size: 0.9375rem; line-height: 1.5; }
  `]
})
export class ForbiddenComponent {
  private route = inject(ActivatedRoute);
  readonly moduleName = (this.route.snapshot.queryParamMap.get('module') || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}
