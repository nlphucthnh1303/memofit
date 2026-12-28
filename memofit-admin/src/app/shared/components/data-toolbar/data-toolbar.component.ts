import { Component, ElementRef, HostListener, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../ui/button/button.component';
import { CheckboxComponent } from '../../ui/checkbox/checkbox.component';
import { InputComponent } from '../../ui/input/input.component';

export interface ColumnOption {
  key: string;
  label: string;
  visible: boolean;
}

@Component({
  selector: 'app-data-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, CheckboxComponent, InputComponent],
  templateUrl: './data-toolbar.component.html'
})
export class DataToolbarComponent {
  readonly searchPlaceholder = input<string>('Tìm kiếm từ khóa...');
  readonly searchValue = input<string>('');
  readonly activeFiltersCount = input<number>(0);
  readonly columns = input<ColumnOption[]>([]);

  readonly searchChange = output<string>();
  readonly openFilter = output<void>();
  readonly clearFilters = output<void>();
  readonly toggleColumn = output<string>();

  readonly isColumnMenuOpen = signal<boolean>(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isColumnMenuOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.isColumnMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isColumnMenuOpen.set(false);
  }

  toggleColumnMenu(): void {
    this.isColumnMenuOpen.update((open) => !open);
  }

  onToggleColumn(key: string): void {
    this.toggleColumn.emit(key);
  }
}
