import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model } from '@angular/core';

export interface TabItem {
  id: string;
  label: string;
  count?: number | null;
  disabled?: boolean;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-tabs-host' },
  template: `
    <div
      [class]="variant() === 'segment' ? 'mf-segment' : 'mf-tabs-list'"
      role="tablist"
      [attr.aria-label]="ariaLabel() || null"
    >
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          [class]="variant() === 'segment' ? 'mf-segment-item' : 'mf-tab'"
          [class.is-active]="tab.id === active()"
          [attr.aria-selected]="tab.id === active()"
          [attr.tabindex]="tab.id === active() ? 0 : -1"
          [disabled]="tab.disabled"
          (click)="active.set(tab.id)"
          (keydown)="onKeydown($event)"
        >
          <span>{{ tab.label }}</span>
          @if (tab.count !== undefined && tab.count !== null) {
            <span class="mf-tab-count">{{ tab.count }}</span>
          }
        </button>
      }
    </div>
  `
})
export class TabsComponent {
  readonly tabs = input.required<TabItem[]>();
  readonly active = model.required<string>();
  readonly variant = input<'line' | 'segment'>('line');
  readonly ariaLabel = input<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
    const enabled = this.tabs().filter((tab) => !tab.disabled);
    if (enabled.length === 0) return;
    event.preventDefault();
    const current = enabled.findIndex((tab) => tab.id === this.active());
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % enabled.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + enabled.length) % enabled.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = enabled.length - 1;
    this.active.set(enabled[next].id);
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('[role="tab"].is-active')?.focus());
  }
}
