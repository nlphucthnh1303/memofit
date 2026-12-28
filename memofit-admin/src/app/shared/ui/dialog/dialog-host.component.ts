import { Component, Injector, inject } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { DialogService } from './dialog.service';
import { DialogRef, DialogItem, DIALOG_DATA, DIALOG_OPTIONS } from './dialog-core';

@Component({
  selector: 'app-dialog-host',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `
    @for (dialog of dialogService.dialogs(); track dialog.id) {
      <ng-container *ngComponentOutlet="dialog.component; injector: createInjector(dialog)"></ng-container>
    }
  `
})
export class DialogHostComponent {
  dialogService = inject(DialogService);
  private parentInjector = inject(Injector);
  private readonly injectors = new Map<string, Injector>();

  createInjector(dialog: DialogItem): Injector {
    const existing = this.injectors.get(dialog.id);
    if (existing) return existing;
    const created = Injector.create({
      parent: this.parentInjector,
      providers: [
        { provide: DialogRef, useValue: dialog.dialogRef },
        { provide: DIALOG_DATA, useValue: dialog.config?.data || null },
        { provide: DIALOG_OPTIONS, useValue: dialog.config || {} }
      ]
    });
    this.injectors.set(dialog.id, created);
    return created;
  }
}
