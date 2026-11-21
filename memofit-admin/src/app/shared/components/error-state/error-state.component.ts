import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="mf-state is-error" role="alert">
      <div class="mf-state-icon">
        <mat-icon>error_outline</mat-icon>
      </div>
      <h3 class="mf-state-title">Không thể tải dữ liệu</h3>
      <p class="mf-state-text">{{ message() || 'Đã có lỗi xảy ra từ máy chủ.' }}</p>
      <button type="button" class="mf-btn mf-btn-secondary mf-btn-sm" (click)="retry.emit()">
        <mat-icon>refresh</mat-icon>
        <span>Thử lại</span>
      </button>
    </div>
  `
})
export class ErrorStateComponent {
  readonly message = input<string | null>(null);
  readonly retry = output<void>();
}
