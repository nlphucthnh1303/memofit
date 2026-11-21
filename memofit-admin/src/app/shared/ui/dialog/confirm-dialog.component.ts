import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { DIALOG_DATA, DialogRef } from './dialog-core';

export type DialogType = 'success' | 'warning' | 'error' | 'info';

export interface ConfirmDialogData {
  title: string;
  message: string;
  type?: DialogType;
  confirmText?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="mf-modal-header">
      <div class="confirm-head">
        <span class="confirm-icon" [attr.data-kind]="data.type || 'info'">
          <mat-icon>{{ getTheme().icon }}</mat-icon>
        </span>
        <h3 class="mf-modal-title">{{ data.title }}</h3>
      </div>
    </div>
    <div class="mf-modal-body">
      <p class="confirm-message">{{ data.message }}</p>
    </div>
    <div class="mf-modal-footer">
      <button type="button" class="mf-btn mf-btn-secondary" (click)="dialogRef.close(false)">Hủy bỏ</button>
      <button type="button" [class]="'mf-btn ' + getTheme().btn" (click)="dialogRef.close(true)">
        {{ data.confirmText || 'Xác nhận' }}
      </button>
    </div>
  `,
  styles: [
    `
    .confirm-head { display: flex; align-items: center; gap: 12px; }
    .confirm-icon { width: 36px; height: 36px; border-radius: 999px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: var(--mf-badge-info-bg); color: var(--mf-badge-info-text); }
    .confirm-icon .mat-icon { font-size: 20px; width: 20px; height: 20px; line-height: 20px; }
    .confirm-icon[data-kind="success"] { background: var(--mf-badge-success-bg); color: var(--mf-badge-success-text); }
    .confirm-icon[data-kind="warning"] { background: var(--mf-badge-gold-bg); color: var(--mf-badge-gold-text); }
    .confirm-icon[data-kind="error"] { background: var(--mf-badge-error-bg); color: var(--mf-badge-error-text); }
    .confirm-message { margin: 0; font-size: 13px; line-height: 1.6; color: var(--mf-text-sub); }
    `
  ]
})export class ConfirmDialogComponent {
  dialogRef = inject(DialogRef);
  data = inject<ConfirmDialogData>(DIALOG_DATA);

  getTheme() {
    const type = this.data?.type || 'info';
    const themes = {
      success: { icon: 'check_circle', btn: 'mf-btn-primary' },
      warning: { icon: 'warning_amber', btn: 'mf-btn-accent' },
      error: { icon: 'delete_outline', btn: 'mf-btn-danger-solid' },
      info: { icon: 'info', btn: 'mf-btn-primary' }
    };
    return themes[type];
  }
}
