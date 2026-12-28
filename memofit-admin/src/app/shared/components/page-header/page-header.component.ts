import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../ui/button/button.component';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  templateUrl: './page-header.component.html'
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly description = input<string>();
  readonly actionLabel = input<string>();
  readonly primaryActionLabel = input<string>();
  readonly actionIcon = input<string>('add');
  readonly primaryActionIcon = input<string>('add');
  readonly actionDisabled = input<boolean>(false);
  readonly secondaryActionLabel = input<string>();
  readonly secondaryActionIcon = input<string>();
  readonly secondaryActionDisabled = input<boolean>(false);

  readonly actionClick = output<void>();
  readonly primaryActionClick = output<void>();
  readonly secondaryActionClick = output<void>();

  readonly computedSubtitle = computed(() => this.subtitle() || this.description() || '');
  readonly computedActionLabel = computed(() => this.actionLabel() || this.primaryActionLabel() || '');
  readonly computedActionIcon = computed(() => {
    const icon = this.actionIcon();
    if (icon && icon !== 'add') {
      return icon;
    }
    return this.primaryActionIcon() || 'add';
  });

  onActionClick(): void {
    if (!this.actionDisabled()) {
      this.actionClick.emit();
      this.primaryActionClick.emit();
    }
  }

  onSecondaryActionClick(): void {
    if (!this.secondaryActionDisabled()) {
      this.secondaryActionClick.emit();
    }
  }
}
