import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-form-field',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './form-field.component.html'
})
export class FormFieldComponent {
  readonly label = input<string>();
  readonly required = input<boolean>(false);
  readonly forId = input<string>();
  readonly error = input<string>();
  readonly control = input<AbstractControl | null>(null);

  get errorMessage(): string | null {
    if (this.error()) {
      return this.error()!;
    }
    const ctrl = this.control();
    if (!ctrl || !ctrl.errors || (!ctrl.dirty && !ctrl.touched)) {
      return null;
    }
    if (ctrl.errors['required']) {
      return 'Trường này không được để trống';
    }
    if (ctrl.errors['whitespace']) {
      return 'Vui lòng không nhập chỉ khoảng trắng';
    }
    if (ctrl.errors['invalidEmail'] || ctrl.errors['email']) {
      return 'Email không đúng định dạng';
    }
    if (ctrl.errors['invalidPhone']) {
      return 'Số điện thoại không hợp lệ';
    }
    if (ctrl.errors['minlength']) {
      const min = ctrl.errors['minlength'].requiredLength;
      return `Tối thiểu ${min} ký tự`;
    }
    if (ctrl.errors['maxlength']) {
      const max = ctrl.errors['maxlength'].requiredLength;
      return `Tối đa ${max} ký tự`;
    }
    return 'Dữ liệu không hợp lệ';
  }
}
