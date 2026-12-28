import { ChangeDetectionStrategy, Component, ElementRef, computed, forwardRef, input, signal, viewChildren } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-otp-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => OtpInputComponent), multi: true }],
  template: `
    <div class="mf-otp-inputs" role="group" [attr.aria-label]="ariaLabel()" (paste)="onPaste($event)">
      @for (digit of digits(); track $index) {
        <input
          #box
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="1"
          [value]="digit"
          [disabled]="disabled()"
          [attr.aria-label]="'Ký tự OTP ' + ($index + 1)"
          (input)="onInput($index, box.value)"
          (keydown)="onKeydown($index, $event)"
          (focus)="box.select()"
          (blur)="onTouched()"
        />
      }
    </div>
  `
})
export class OtpInputComponent implements ControlValueAccessor {
  readonly length = input<number>(6);
  readonly ariaLabel = input<string>('Mã xác thực');

  readonly disabled = signal(false);
  private readonly value = signal('');
  private readonly boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  readonly digits = computed(() => Array.from({ length: this.length() }, (_, index) => this.value()[index] ?? ''));

  private onChange: (value: string) => void = () => undefined;
  onTouched: () => void = () => undefined;

  writeValue(value: string | null): void {
    this.value.set((value ?? '').replace(/\D/g, '').slice(0, this.length()));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  onInput(index: number, raw: string): void {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const chars = this.digits();
    chars[index] = digit;
    this.commit(chars.join(''));
    const element = this.boxes()[index]?.nativeElement;
    if (element) element.value = digit;
    if (digit) this.focusBox(index + 1);
  }

  onKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.digits()[index]) {
      event.preventDefault();
      this.focusBox(index - 1);
    }
    if (event.key === 'ArrowLeft') this.focusBox(index - 1);
    if (event.key === 'ArrowRight') this.focusBox(index + 1);
  }

  onPaste(event: ClipboardEvent): void {
    const pasted = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, this.length());
    if (!pasted) return;
    event.preventDefault();
    this.commit(pasted);
    this.focusBox(Math.min(pasted.length, this.length() - 1));
  }

  private commit(next: string): void {
    this.value.set(next);
    this.onChange(next);
  }

  private focusBox(index: number): void {
    const target = this.boxes()[index]?.nativeElement;
    if (target) setTimeout(() => target.focus());
  }
}
