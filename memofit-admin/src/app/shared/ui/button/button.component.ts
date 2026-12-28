import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-solid' | 'accent' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'mf-button',
    '[class.is-block]': 'block()'
  },
  template: `
    <button
      [class]="classes()"
      [type]="type()"
      [disabled]="disabled() || loading()"
      [attr.form]="form() || null"
      [attr.title]="title() || null"
      [attr.aria-label]="ariaLabel() || (iconOnly() ? title() : null) || null"
      [attr.aria-pressed]="pressed()"
      [attr.aria-expanded]="expanded()"
    >
      @if (loading()) {
        <span class="mf-spinner is-sm"></span>
      } @else if (icon()) {
        <mat-icon aria-hidden="true">{{ icon() }}</mat-icon>
      }
      @if (!iconOnly()) {
        <span class="mf-btn-label"><ng-content /></span>
      }
      @if (iconEnd() && !iconOnly()) {
        <mat-icon aria-hidden="true">{{ iconEnd() }}</mat-icon>
      }
    </button>
  `
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly icon = input<string>();
  readonly iconEnd = input<string>();
  readonly iconOnly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly block = input<boolean>(false);
  readonly form = input<string>();
  readonly title = input<string>();
  readonly ariaLabel = input<string>();
  readonly pressed = input<boolean | null>(null);
  readonly expanded = input<boolean | null>(null);

  readonly classes = computed(() => {
    if (this.iconOnly()) {
      const tone = this.variant() === 'danger' ? ' is-danger' : this.variant() === 'outline' ? ' is-bordered' : '';
      return `mf-icon-btn${tone}${this.size() === 'sm' ? ' is-sm' : ''}`;
    }
    const sizeClass = this.size() === 'md' ? '' : ` mf-btn-${this.size()}`;
    return `mf-btn mf-btn-${this.variant()}${sizeClass}${this.block() ? ' mf-btn-block' : ''}`;
  });
}
