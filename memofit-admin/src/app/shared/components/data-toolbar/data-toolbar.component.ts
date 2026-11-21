import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface ColumnOption {
  key: string;
  label: string;
  visible: boolean;
}

@Component({
  selector: 'app-data-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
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

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChange.emit(value);
  }

  toggleColumnMenu(): void {
    this.isColumnMenuOpen.update((open) => !open);
  }

  onToggleColumn(key: string): void {
    this.toggleColumn.emit(key);
  }
}
