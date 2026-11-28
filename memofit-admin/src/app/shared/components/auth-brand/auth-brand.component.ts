import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-auth-brand',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-auth-brand' },
  template: `
    <span class="mf-logo">
      <span class="mf-logo-mark" aria-label="Logo slot"></span>
      <span class="mf-logo-text">
        <span class="mf-logo-name">Memofit</span>
        <span class="mf-logo-tag">Admin Console</span>
      </span>
    </span>
    <div>
      <h2 class="mf-auth-brand-title">Vận hành nền tảng TOEIC 4 kỹ năng trên khung CEFR</h2>
      <p class="mf-auth-brand-text">
        Quản trị từ vựng, Nền tảng ngữ pháp, Speaking/Writing Studio, Template chuẩn hóa & duyệt đề AI trong một bảng điều khiển.
      </p>
    </div>
    <span class="mf-auth-brand-foot">Memofit · Khu vực dành cho nhân sự quản trị</span>
  `
})
export class AuthBrandComponent {}
