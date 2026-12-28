import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CheckboxComponent), multi: true }],
  host: { class: 'mf-checkbox-host' },
  template: `
    <label class="mf-checkbox" [class.is-disabled]="isDisabled()">
      <input
        type="checkbox"
        class="mf-checkbox-native"
        [id]="inputId() || null"
        [checked]="state()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel() || null"
        (change)="toggle($event)"
      />
      <span class="mf-checkbox-box" aria-hidden="true">
        <mat-icon>{{ indeterminate() ? 'remove' : 'check' }}</mat-icon>
      </span>
      <span class="mf-checkbox-label"><ng-content /></span>
    </label>
  `
})
export class CheckboxComponent implements ControlValueAccessor {
  readonly checked = input<boolean | undefined>(undefined);
  readonly indeterminate = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly inputId = input<string>();
  readonly ariaLabel = input<string>();
  readonly checkedChange = output<boolean>();

  readonly state = signal(false);
  private readonly injector = inject(Injector);
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const external = this.checked();
      if (external !== undefined) this.state.set(external);
    });
  }

  writeValue(value: boolean | null): void {
    this.state.set(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  toggle(event: Event): void {
    const next = !this.state();
    if (this.checked() === undefined) {
      this.state.set(next);
    } else {
      const element = event.target as HTMLInputElement;
      afterNextRender(() => (element.checked = this.state()), { injector: this.injector });
    }
    this.onChange(next);
    this.onTouched();
    this.checkedChange.emit(next);
  }
}
