import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-auth-brand',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-auth-brand' },
  template: `
    <span class="mf-logo">
      <span class="mf-logo-mark">M</span>
      <span class="mf-logo-text">
        <span class="mf-logo-name">Memofit</span>
        <span class="mf-logo-tag">Admin Console</span>
      </span>
    </span>
    <div>
      <h2 class="mf-auth-brand-title">Vận hành nền tảng học tiếng Anh theo khung CEFR</h2>
      <p class="mf-auth-brand-text">
        Quản lý từ vựng, lộ trình A1–C2, ngân hàng câu hỏi, đề thi và học viên trong một bảng điều khiển.
      </p>
    </div>
    <span class="mf-auth-brand-foot">Memofit · Khu vực dành cho nhân sự quản trị</span>
  `
})
export class AuthBrandComponent {}
