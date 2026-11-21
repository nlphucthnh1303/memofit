import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 border border-red-200 rounded-2xl my-4">
      <div class="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 mb-3 shadow-xs">
        <mat-icon class="text-2xl w-6 h-6">error_outline</mat-icon>
      </div>
      <h3 class="text-sm font-bold text-red-900 mb-1">Không thể tải dữ liệu</h3>
      <p class="text-xs text-red-700 max-w-md mb-4 leading-relaxed">{{ message() || 'Đã có lỗi xảy ra từ máy chủ.' }}</p>
      <button
        type="button"
        (click)="retry.emit()"
        class="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-xs transition cursor-pointer"
      >
        <mat-icon class="text-base w-4 h-4">refresh</mat-icon>
        <span>Thử lại</span>
      </button>
    </div>
  `
})
export class ErrorStateComponent {
  readonly message = input<string | null>(null);
  readonly retry = output<void>();
}
