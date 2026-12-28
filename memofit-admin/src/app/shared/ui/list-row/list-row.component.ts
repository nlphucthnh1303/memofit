import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-list-row',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-list-row-host' },
  template: `
    <button
      type="button"
      class="mf-list-row"
      [class.is-selected]="selected()"
      [disabled]="disabled()"
      [attr.aria-current]="selected() ? 'true' : null"
      [attr.aria-label]="ariaLabel() || null"
    >
      <ng-content />
    </button>
  `
})
export class ListRowComponent {
  readonly selected = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string>();
}
