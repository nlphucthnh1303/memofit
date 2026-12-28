import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-auth-brand',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-auth-brand' },
  template: `
    <span class="mf-logo">
      <span class="mf-logo-mark"><img src="/logo-mark.png" alt="MemoFit" class="mf-logo-mark-img" /></span>
      <span class="mf-logo-text">
        <span class="mf-logo-name">MemoFit</span>
        <span class="mf-logo-tag">Quản trị</span>
      </span>
    </span>
    <div>
      <h2 class="mf-auth-brand-title">Quản trị nội dung và vận hành Memofit</h2>
      <p class="mf-auth-brand-text">
        Từ vựng, đề TOEIC 4 kỹ năng, câu hỏi do AI sinh, học viên và doanh thu.
      </p>
    </div>
    <span class="mf-auth-brand-foot">Chỉ dành cho nhân sự Memofit</span>
  `
})
export class AuthBrandComponent {}
