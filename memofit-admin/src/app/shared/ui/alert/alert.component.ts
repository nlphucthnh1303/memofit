import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ButtonComponent } from '../button/button.component';

export type AlertType = 'success' | 'error' | 'info' | 'warning';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [MatIconModule, ButtonComponent],
  template: `
    @if (!closed) {
      <div role="alert" [class]="'mf-alert is-' + type">
        <mat-icon>{{ iconNames[type] }}</mat-icon>
        <div class="flex-1 min-w-0">
          @if (title) {
            <p class="font-semibold m-0">{{ title }}</p>
          }
          <div [class.mt-1]="title">
            <ng-content></ng-content>
          </div>
        </div>
        @if (dismissible) {
          <app-button [iconOnly]="true" size="sm" icon="close" title="Đóng" (click)="onClose()" />
        }
      </div>
    }
  `
})
export class AlertComponent {
  @Input() type: AlertType = 'info';
  @Input() title = '';
  @Input() dismissible = true;
  @Output() closeAlert = new EventEmitter<void>();

  closed = false;

  iconNames: Record<AlertType, string> = {
    success: 'check_circle',
    error: 'error',
    warning: 'warning_amber',
    info: 'info'
  };

  onClose() {
    this.closed = true;
    this.closeAlert.emit();
  }
}
