import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'brand' | 'pro';

const toneClass: Record<BadgeTone, string> = {
  neutral: 'mf-badge-muted',
  success: 'mf-badge-success',
  warning: 'mf-badge-warning',
  danger: 'mf-badge-error',
  brand: 'mf-badge-primary',
  pro: 'mf-badge-gold'
};

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-badge-host' },
  template: `<span [class]="classes()"><ng-content /></span>`
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
  readonly wrap = input<boolean>(false);

  readonly classes = computed(
    () => `mf-badge ${toneClass[this.tone()]}${this.wrap() ? ' is-wrap' : ''}`
  );
}
