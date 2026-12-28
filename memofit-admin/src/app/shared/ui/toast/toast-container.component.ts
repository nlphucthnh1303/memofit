import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ToastService, ToastType } from './toast.service';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [MatIconModule, ButtonComponent],
  template: `
    <div class="toast-stack">
      @for (toast of toastService.toasts(); track toast.id) {
        <div role="alert" class="toast" [attr.data-kind]="toast.type">
          <mat-icon class="toast-icon">{{ iconNames[toast.type] }}</mat-icon>
          <p class="toast-text">{{ toast.message }}</p>
          <app-button [iconOnly]="true" size="sm" icon="close" title="Đóng" (click)="toastService.remove(toast.id)" />
        </div>
      }
    </div>
  `,
  styles: [
    `
    .toast-stack { position: fixed; top: 16px; right: 16px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; width: min(380px, calc(100vw - 32px)); pointer-events: none; }
    .toast { display: flex; align-items: center; gap: 10px; padding: 12px 12px 12px 14px; background: var(--mf-bg-card); border: 1px solid var(--mf-border); border-radius: var(--mf-radius-md); box-shadow: var(--mf-shadow-lg); pointer-events: auto; animation: toastIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .toast-icon { font-size: 20px; width: 20px; height: 20px; line-height: 20px; flex-shrink: 0; color: var(--mf-info); }
    .toast[data-kind="success"] .toast-icon { color: var(--mf-success); }
    .toast[data-kind="error"] .toast-icon { color: var(--mf-error); }
    .toast[data-kind="warning"] .toast-icon { color: var(--mf-warning); }
    .toast-text { flex: 1; margin: 0; font-size: 13px; font-weight: 600; color: var(--mf-text-main); }
    @keyframes toastIn { from { transform: translateX(24px); opacity: 0; } to { transform: none; opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
    `
  ]
})
export class ToastContainerComponent {
  toastService = inject(ToastService);

  iconNames: Record<ToastType, string> = {
    success: 'check_circle',
    error: 'error',
    warning: 'warning_amber',
    info: 'info'
  };
}
