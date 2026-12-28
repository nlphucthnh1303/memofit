import { ChangeDetectionStrategy, Component, ElementRef, afterEveryRender, computed, inject, input, signal } from '@angular/core';

@Component({
  selector: 'app-option',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { hidden: '' },
  template: `<ng-content />`
})
export class OptionComponent {
  readonly value = input<unknown>();
  readonly label = input<string>();
  readonly disabled = input<boolean>(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly projectedText = signal('');
  readonly text = computed(() => this.label() ?? this.projectedText());

  constructor() {
    afterEveryRender(() => {
      const current = (this.host.nativeElement.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (current !== this.projectedText()) this.projectedText.set(current);
    });
  }
}
