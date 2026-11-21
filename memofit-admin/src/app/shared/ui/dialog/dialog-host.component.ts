import { Component, HostListener, Injector, inject } from '@angular/core';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import { DialogService } from './dialog.service';
import { DialogRef, DialogItem, DIALOG_DATA } from './dialog-core';

@Component({
  selector: 'app-dialog-host',
  standalone: true,
  imports: [CommonModule, NgComponentOutlet],
  template: `
    @for (dialog of dialogService.dialogs(); track dialog.id) {
      <div class="mf-modal-overlay dialog-host-overlay" role="dialog" aria-modal="true">
        <button
          type="button"
          class="dialog-host-backdrop"
          (click)="onBackdropClick($event, dialog)"
          aria-label="Đóng cửa sổ"
        ></button>
        <div class="mf-modal dialog-host-card" [style.max-width]="dialog.config?.width || '440px'">
          <ng-container *ngComponentOutlet="dialog.component; injector: createInjector(dialog)"></ng-container>
        </div>
      </div>
    }
  `,
  styles: [
    `
    .dialog-host-overlay { z-index: 9990; }
    .dialog-host-backdrop { position: fixed; inset: 0; border: none; padding: 0; background: transparent; cursor: default; }
    .dialog-host-card { position: relative; z-index: 1; }
    `
  ]
})
export class DialogHostComponent {
  dialogService = inject(DialogService);
  private parentInjector = inject(Injector);

  @HostListener('document:keydown.escape')
  handleKeyDown() {
    const dialogs = this.dialogService.dialogs();
    if (dialogs.length > 0) {
      const topDialog = dialogs[dialogs.length - 1];
      if (!topDialog.config?.disableClose) {
        topDialog.dialogRef.close();
      }
    }
  }

  createInjector(dialog: DialogItem): Injector {
    return Injector.create({
      parent: this.parentInjector,
      providers: [
        { provide: DialogRef, useValue: dialog.dialogRef },
        { provide: DIALOG_DATA, useValue: dialog.config?.data || null }
      ]
    });
  }

  onBackdropClick(event: MouseEvent, dialog: DialogItem) {
    if (dialog.config?.disableClose) return;
    dialog.dialogRef.close();
  }
}
