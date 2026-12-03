import { Injectable, signal } from '@angular/core';

export interface AppNotification {
  type: 'error' | 'success' | 'info';
  message: string;
}

/** App-wide banner (rendered by LayoutComponent). Used e.g. by the auth interceptor for 403s. */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  readonly current = signal<AppNotification | null>(null);
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(message: string, type: AppNotification['type'] = 'info', durationMs = 6000) {
    this.current.set({ message, type });
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.dismiss(), durationMs);
  }

  dismiss() {
    this.current.set(null);
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
