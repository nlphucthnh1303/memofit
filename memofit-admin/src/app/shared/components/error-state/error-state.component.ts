import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ButtonComponent } from '../../ui/button/button.component';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [MatIconModule, ButtonComponent],
  template: `
    <div class="mf-state is-error" role="alert">
      <div class="mf-state-icon">
        <mat-icon aria-hidden="true">error_outline</mat-icon>
      </div>
      <h3 class="mf-state-title">Không thể tải dữ liệu</h3>
      <p class="mf-state-text">{{ message() || 'Đã có lỗi xảy ra từ máy chủ.' }}</p>
      <app-button variant="secondary" size="sm" icon="refresh" (click)="retry.emit()">Thử lại</app-button>
    </div>
  `
})
export class ErrorStateComponent {
  readonly message = input<string | null>(null);
  readonly retry = output<void>();
}
