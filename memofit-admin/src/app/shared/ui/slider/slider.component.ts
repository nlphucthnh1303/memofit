import { ChangeDetectionStrategy, Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SliderComponent), multi: true }],
  host: { class: 'mf-input-host' },
  template: `
    <div class="mf-slider" [style.--mf-slider-fill.%]="percent()">
      <input
        #field
        type="range"
        class="mf-slider-native"
        [id]="inputId() || null"
        [min]="min()"
        [max]="max()"
        [step]="stepSize()"
        [value]="value()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel() || null"
        (input)="onInput(field.value)"
        (blur)="onTouched()"
      />
      @if (showValue()) {
        <output class="mf-slider-value">{{ value() }}</output>
      }
    </div>
  `
})
export class SliderComponent implements ControlValueAccessor {
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly stepSize = input<number>(1);
  readonly disabled = input<boolean>(false);
  readonly showValue = input<boolean>(true);
  readonly inputId = input<string>();
  readonly ariaLabel = input<string>();

  readonly value = signal(0);
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  readonly percent = computed(() => {
    const span = this.max() - this.min();
    return span <= 0 ? 0 : ((this.value() - this.min()) / span) * 100;
  });

  private onChange: (value: number) => void = () => undefined;
  onTouched: () => void = () => undefined;

  writeValue(value: number | null): void {
    this.value.set(typeof value === 'number' ? value : Number(value ?? this.min()));
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  onInput(raw: string): void {
    const next = Number(raw);
    this.value.set(next);
    this.onChange(next);
  }
}
