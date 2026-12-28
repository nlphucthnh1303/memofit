import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChildren,
  forwardRef,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';
import { MatIconModule } from '@angular/material/icon';
import { OptionComponent } from './option.component';

export interface SelectOption {
  value: unknown;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface SelectItem {
  value: unknown;
  label: string;
  description: string | null;
  disabled: boolean;
}

let selectSequence = 0;

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [OverlayModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectComponent), multi: true }],
  host: { class: 'mf-input-host' },
  template: `
    <button
      #trigger
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      type="button"
      class="mf-select-trigger"
      role="combobox"
      aria-haspopup="listbox"
      [class.is-sm]="size() === 'sm'"
      [class.is-invalid]="invalid()"
      [class.is-open]="open()"
      [id]="inputId() || null"
      [disabled]="isDisabled()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="panelId"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-activedescendant]="open() && activeIndex() >= 0 ? optionId(activeIndex()) : null"
      (click)="toggle()"
      (keydown)="onKeydown($event)"
    >
      <span class="mf-select-value" [class.is-placeholder]="!selectedItem()">
        {{ selectedItem()?.label ?? placeholder() }}
      </span>
      <mat-icon class="mf-select-chevron" aria-hidden="true">expand_more</mat-icon>
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayMinWidth]="panelWidth()"
      [cdkConnectedOverlayHasBackdrop]="true"
      cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
      [cdkConnectedOverlayOffsetY]="4"
      (backdropClick)="close()"
      (detach)="close()"
    >
      <div class="mf-select-panel" [style.max-width.px]="panelMaxWidth()">
        @if (searchable()) {
          <div class="mf-select-search">
            <mat-icon aria-hidden="true">search</mat-icon>
            <input
              #search
              type="text"
              autocomplete="off"
              aria-label="Lọc lựa chọn"
              [placeholder]="searchPlaceholder()"
              [value]="query()"
              (input)="onQuery(search.value)"
              (keydown)="onKeydown($event)"
            />
          </div>
        }
        <div class="mf-select-list" role="listbox" [id]="panelId" #list>
          @for (item of visibleItems(); track $index) {
            <div
              class="mf-select-option"
              role="option"
              tabindex="-1"
              [id]="optionId($index)"
              [class.is-active]="$index === activeIndex()"
              [class.is-selected]="isSelected(item)"
              [class.is-disabled]="item.disabled"
              [attr.aria-selected]="isSelected(item)"
              [attr.aria-disabled]="item.disabled || null"
              (click)="choose(item)"
              (keydown.enter)="choose(item)"
              (mousemove)="activeIndex.set($index)"
            >
              <span class="mf-select-option-text">
                {{ item.label }}
                @if (item.description) {
                  <span class="mf-select-option-desc">{{ item.description }}</span>
                }
              </span>
              @if (isSelected(item)) {
                <mat-icon class="mf-select-check" aria-hidden="true">check</mat-icon>
              }
            </div>
          } @empty {
            <div class="mf-select-empty">{{ emptyText() }}</div>
          }
        </div>
      </div>
    </ng-template>
  `
})
export class SelectComponent implements ControlValueAccessor {
  readonly options = input<SelectOption[]>([]);
  readonly placeholder = input<string>('Chọn');
  readonly size = input<'sm' | 'md'>('md');
  readonly invalid = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly searchable = input<boolean>(false);
  readonly searchPlaceholder = input<string>('Tìm');
  readonly emptyText = input<string>('Không có lựa chọn');
  readonly inputId = input<string>();
  readonly ariaLabel = input<string>();

  readonly changed = output<unknown>();

  readonly open = signal(false);
  readonly activeIndex = signal(-1);
  readonly query = signal('');
  readonly panelWidth = signal(160);
  readonly panelMaxWidth = signal(480);
  readonly panelId = `mf-select-panel-${++selectSequence}`;

  private readonly projected = contentChildren(OptionComponent, { descendants: true });
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly listRef = viewChild<ElementRef<HTMLElement>>('list');
  private readonly searchRef = viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly value = signal<unknown>(null);
  private readonly formDisabled = signal(false);
  private typeBuffer = '';
  private typeTimer: ReturnType<typeof setTimeout> | null = null;

  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  readonly items = computed<SelectItem[]>(() => [
    ...this.options().map((option) => ({
      value: option.value,
      label: option.label,
      description: option.description ?? null,
      disabled: !!option.disabled
    })),
    ...this.projected().map((option) => ({
      value: option.value(),
      label: option.text(),
      description: null,
      disabled: option.disabled()
    }))
  ]);

  readonly visibleItems = computed(() => {
    const term = this.query().trim().toLowerCase();
    if (!term) return this.items();
    return this.items().filter((item) => item.label.toLowerCase().includes(term));
  });

  readonly selectedItem = computed(() => this.items().find((item) => this.matches(item.value, this.value())) ?? null);

  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: unknown): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  optionId(index: number): string {
    return `${this.panelId}-option-${index}`;
  }

  isSelected(item: SelectItem): boolean {
    return this.matches(item.value, this.value());
  }

  toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.openPanel();
    }
  }

  openPanel(): void {
    if (this.isDisabled()) return;
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    this.panelWidth.set(Math.max(160, Math.round(rect.width)));
    this.panelMaxWidth.set(Math.max(480, Math.round(rect.width)));
    this.query.set('');
    const selectedIndex = this.items().findIndex((item) => this.isSelected(item));
    this.activeIndex.set(selectedIndex >= 0 ? selectedIndex : this.nextEnabled(-1, 1));
    this.open.set(true);
    setTimeout(() => {
      this.searchRef()?.nativeElement.focus();
      this.scrollActiveIntoView();
    });
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.onTouched();
    this.trigger().nativeElement.focus();
  }

  choose(item: SelectItem): void {
    if (item.disabled) return;
    this.value.set(item.value);
    this.onChange(item.value);
    this.changed.emit(item.value);
    this.close();
  }

  onQuery(term: string): void {
    this.query.set(term);
    this.activeIndex.set(this.nextEnabled(-1, 1));
  }

  onKeydown(event: KeyboardEvent): void {
    const key = event.key;
    if (!this.open()) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
        event.preventDefault();
        this.openPanel();
      }
      return;
    }
    if (key === 'Escape' || key === 'Tab') {
      if (key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
      this.close();
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.set(this.nextEnabled(this.activeIndex(), key === 'ArrowDown' ? 1 : -1));
      this.scrollActiveIntoView();
      return;
    }
    if (key === 'Home' || key === 'End') {
      event.preventDefault();
      this.activeIndex.set(key === 'Home' ? this.nextEnabled(-1, 1) : this.nextEnabled(this.visibleItems().length, -1));
      this.scrollActiveIntoView();
      return;
    }
    if (key === 'Enter' || (key === ' ' && !this.searchable())) {
      event.preventDefault();
      const item = this.visibleItems()[this.activeIndex()];
      if (item) this.choose(item);
      return;
    }
    if (!this.searchable() && key.length === 1) {
      this.typeAhead(key);
    }
  }

  private typeAhead(char: string): void {
    this.typeBuffer += char.toLowerCase();
    if (this.typeTimer) clearTimeout(this.typeTimer);
    this.typeTimer = setTimeout(() => (this.typeBuffer = ''), 600);
    const index = this.visibleItems().findIndex(
      (item) => !item.disabled && item.label.toLowerCase().startsWith(this.typeBuffer)
    );
    if (index >= 0) {
      this.activeIndex.set(index);
      this.scrollActiveIntoView();
    }
  }

  private nextEnabled(from: number, direction: number): number {
    const list = this.visibleItems();
    let index = from + direction;
    while (index >= 0 && index < list.length) {
      if (!list[index].disabled) return index;
      index += direction;
    }
    return from >= 0 && from < list.length ? from : -1;
  }

  private scrollActiveIntoView(): void {
    setTimeout(() => {
      const list = this.listRef()?.nativeElement;
      const active = list?.querySelector<HTMLElement>('.mf-select-option.is-active');
      active?.scrollIntoView({ block: 'nearest' });
    });
  }

  private matches(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (a === null || a === undefined || b === null || b === undefined) return false;
    if (typeof a === 'object' || typeof b === 'object') return false;
    return String(a) === String(b);
  }
}
