import { ChangeDetectionStrategy, Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-textarea',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextareaComponent), multi: true }],
  host: { class: 'mf-input-host' },
  template: `
    <textarea
      #field
      class="mf-textarea"
      [class.is-invalid]="invalid()"
      [class.is-mono]="mono()"
      [class.is-reading]="reading()"
      [id]="inputId() || null"
      [rows]="rows()"
      [value]="value()"
      [placeholder]="placeholder()"
      [disabled]="isDisabled()"
      [readOnly]="readonly()"
      [attr.maxlength]="maxlength() ?? null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-invalid]="invalid() || null"
      (input)="onInput(field.value)"
      (blur)="onTouched()"
    ></textarea>
  `
})
export class TextareaComponent implements ControlValueAccessor {
  readonly placeholder = input<string>('');
  readonly inputId = input<string>();
  readonly rows = input<number>(3);
  readonly invalid = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly mono = input<boolean>(false);
  readonly reading = input<boolean>(false);
  readonly maxlength = input<number>();
  readonly ariaLabel = input<string>();

  readonly value = signal('');
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: string) => void = () => undefined;
  onTouched: () => void = () => undefined;

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  onInput(raw: string): void {
    this.value.set(raw);
    this.onChange(raw);
  }
}
