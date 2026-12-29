import { ChangeDetectionStrategy, Component, ElementRef, computed, forwardRef, input, output, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';
export type InputValue = string | number | null;

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => InputComponent), multi: true }],
  host: {
    class: 'mf-input-host',
    '[class.is-narrow]': 'narrow()'
  },
  template: `
    <div
      class="mf-control"
      [class.is-sm]="size() === 'sm'"
      [class.is-invalid]="invalid()"
      [class.is-disabled]="isDisabled()"
      [class.is-readonly]="readonly()"
    >
      @if (icon()) {
        <mat-icon class="mf-control-icon" aria-hidden="true">{{ icon() }}</mat-icon>
      }
      @if (prefix()) {
        <span class="mf-control-affix">{{ prefix() }}</span>
      }
      <input
        #field
        class="mf-control-field"
        [class.is-mono]="mono()"
        [class.is-upper]="uppercase()"
        [class.is-num]="type() === 'number'"
        [type]="nativeType()"
        [id]="inputId() || null"
        [attr.name]="name() || null"
        [value]="displayValue()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [readOnly]="readonly()"
        [attr.inputmode]="type() === 'number' ? 'decimal' : inputmode() || null"
        [attr.autocomplete]="autocomplete() || null"
        [attr.maxlength]="maxlength() ?? null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-invalid]="invalid() || null"
        (input)="onInput(field.value)"
        (blur)="onBlur()"
        (keydown.enter)="enter.emit()"
        (keydown.arrowUp)="onArrow($event, 1)"
        (keydown.arrowDown)="onArrow($event, -1)"
      />
      @if (suffix()) {
        <span class="mf-control-affix">{{ suffix() }}</span>
      }
      @if (type() === 'search' && displayValue()) {
        <button type="button" class="mf-control-action" aria-label="Xóa nội dung tìm kiếm" (click)="clear()">
          <mat-icon aria-hidden="true">close</mat-icon>
        </button>
      }
      @if (type() === 'password') {
        <button
          type="button"
          class="mf-control-action"
          [attr.aria-label]="revealed() ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
          [attr.aria-pressed]="revealed()"
          (click)="revealed.set(!revealed())"
        >
          <mat-icon aria-hidden="true">{{ revealed() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
      }
      @if (type() === 'number' && !readonly()) {
        <span class="mf-stepper">
          <button type="button" tabindex="-1" aria-label="Tăng" [disabled]="isDisabled()" (click)="step(1)">
            <mat-icon aria-hidden="true">expand_less</mat-icon>
          </button>
          <button type="button" tabindex="-1" aria-label="Giảm" [disabled]="isDisabled()" (click)="step(-1)">
            <mat-icon aria-hidden="true">expand_more</mat-icon>
          </button>
        </span>
      }
    </div>
  `
})
export class InputComponent implements ControlValueAccessor {
  readonly type = input<InputType>('text');
  readonly placeholder = input<string>('');
  readonly inputId = input<string>();
  readonly name = input<string>();
  readonly icon = input<string>();
  readonly prefix = input<string>();
  readonly suffix = input<string>();
  readonly size = input<'sm' | 'md'>('md');
  readonly invalid = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly mono = input<boolean>(false);
  readonly uppercase = input<boolean>(false);
  readonly narrow = input<boolean>(false);
  readonly thousandsSeparator = input<boolean>(false);
  readonly min = input<number>();
  readonly max = input<number>();
  readonly stepSize = input<number>(1);
  readonly maxlength = input<number>();
  readonly inputmode = input<string>();
  readonly autocomplete = input<string>();
  readonly ariaLabel = input<string>();

  readonly enter = output<void>();
  readonly blurred = output<void>();

  readonly revealed = signal(false);
  private readonly value = signal<InputValue>(null);
  private readonly formDisabled = signal(false);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  readonly nativeType = computed(() => {
    if (this.type() === 'number') return 'text';
    if (this.type() === 'password') return this.revealed() ? 'text' : 'password';
    return this.type();
  });
  readonly displayValue = computed(() => {
    const current = this.value();
    if (current === null || current === undefined) return '';
    if (this.type() === 'number' && this.thousandsSeparator() && typeof current === 'number' && !Number.isNaN(current)) {
      return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.trunc(current));
    }
    return String(current);
  });

  private onChange: (value: InputValue) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: InputValue): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: InputValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  focus(): void {
    this.field().nativeElement.focus();
  }

  onInput(raw: string): void {
    if (this.type() !== 'number') {
      this.commit(raw);
      return;
    }
    if (this.thousandsSeparator()) {
      const digits = raw.replace(/[^\d]/g, '');
      if (digits === '') {
        this.commit(null);
        return;
      }
      const parsed = Number(digits);
      this.commit(parsed);
      const formatted = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(parsed);
      if (this.field().nativeElement.value !== formatted) {
        this.field().nativeElement.value = formatted;
      }
      return;
    }
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-') {
      this.commit(null);
      return;
    }
    const parsed = Number(trimmed.replace(',', '.'));
    if (Number.isNaN(parsed)) {
      this.field().nativeElement.value = this.displayValue();
      return;
    }
    this.commit(parsed);
  }

  onBlur(): void {
    if (this.type() === 'number' && typeof this.value() === 'number') {
      this.commit(this.clamp(this.value() as number));
    }
    this.onTouched();
    this.blurred.emit();
  }

  onArrow(event: Event, direction: number): void {
    if (this.type() !== 'number' || this.readonly()) return;
    event.preventDefault();
    this.step(direction);
  }

  step(direction: number): void {
    const current = typeof this.value() === 'number' ? (this.value() as number) : (this.min() ?? 0);
    const precision = (String(this.stepSize()).split('.')[1] || '').length;
    const next = Number((current + direction * this.stepSize()).toFixed(precision));
    this.commit(this.clamp(next));
  }

  clear(): void {
    this.commit('');
    this.focus();
  }

  private clamp(value: number): number {
    const min = this.min();
    const max = this.max();
    if (min !== undefined && value < min) return min;
    if (max !== undefined && value > max) return max;
    return value;
  }

  private commit(value: InputValue): void {
    this.value.set(value);
    this.onChange(value);
  }
}
