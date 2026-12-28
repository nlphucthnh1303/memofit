import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DIALOG_OPTIONS, DialogRef } from './dialog-core';
import { ModalComponent } from '../modal/modal.component';
import { ButtonComponent, ButtonVariant } from '../button/button.component';

export type DialogType = 'success' | 'warning' | 'error' | 'info';

export interface ConfirmDialogData {
  title: string;
  message: string;
  type?: DialogType;
  confirmText?: string;
}

const confirmVariant: Record<DialogType, ButtonVariant> = {
  success: 'primary',
  warning: 'primary',
  error: 'danger-solid',
  info: 'primary'
};

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent, ButtonComponent],
  template: `
    <app-modal [heading]="data.title" size="sm" [dismissible]="!options?.disableClose" (closed)="dialogRef.close(false)">
      <p class="mf-confirm-message">{{ data.message }}</p>
      <div modalFooter>
        <app-button variant="secondary" (click)="dialogRef.close(false)">Hủy</app-button>
        <app-button [variant]="confirmVariant" (click)="dialogRef.close(true)">
          {{ data.confirmText || 'Xác nhận' }}
        </app-button>
      </div>
    </app-modal>
  `
})
export class ConfirmDialogComponent {
  dialogRef = inject(DialogRef);
  data = inject<ConfirmDialogData>(DIALOG_DATA);
  options = inject(DIALOG_OPTIONS, { optional: true });

  get confirmVariant(): ButtonVariant {
    return confirmVariant[this.data?.type || 'info'];
  }
}
