import { Component, inject, signal, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfigService, SystemConfig } from '../../services/config.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DataToolbarComponent, ColumnOption } from '../../shared/components/data-toolbar/data-toolbar.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';

import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-global-configs',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, DataToolbarComponent, FormFieldComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './global-configs.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GlobalConfigsComponent implements OnInit {
  private configService = inject(ConfigService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  readonly configs = signal<SystemConfig[]>([]);
  readonly filteredConfigs = signal<SystemConfig[]>([]);
  readonly searchKeyword = signal<string>('');
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isModalOpen = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);

  editingKey = '';
  editingValue = '';
  editingDataType = 'STRING';
  editingDescription = '';
  editingIsPublic = false;

  readonly columns = signal<ColumnOption[]>([
    { key: 'config_key', label: 'Tên tham số', visible: true },
    { key: 'config_value', label: 'Giá trị cấu hình', visible: true },
    { key: 'data_type', label: 'Kiểu dữ liệu', visible: true },
    { key: 'is_public', label: 'Công khai Client', visible: true },
    { key: 'description', label: 'Mô tả', visible: true }
  ]);

  ngOnInit(): void {
    this.loadConfigs();
  }

  loadConfigs(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.configService.getConfigs().subscribe({
      next: (res) => {
        const data = res.data || res;
        this.configs.set(data);
        this.applyFilter();
        this.isLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải cấu hình hệ thống');
        this.isLoading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  onSearch(query: string): void {
    this.searchKeyword.set(query);
    this.applyFilter();
  }

  applyFilter(): void {
    const q = this.searchKeyword().toLowerCase().trim();
    if (!q) {
      this.filteredConfigs.set(this.configs());
      return;
    }
    const filtered = this.configs().filter(
      (c) =>
        c.config_key.toLowerCase().includes(q) ||
        c.config_value.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
    this.filteredConfigs.set(filtered);
  }

  openCreateModal(): void {
    this.isEditing.set(false);
    this.editingKey = '';
    this.editingValue = '';
    this.editingDataType = 'STRING';
    this.editingDescription = '';
    this.editingIsPublic = false;
    this.isModalOpen.set(true);
  }

  openEditModal(cfg: SystemConfig): void {
    this.isEditing.set(true);
    this.editingKey = cfg.config_key;
    this.editingValue = cfg.config_value;
    this.editingDataType = cfg.data_type || 'STRING';
    this.editingDescription = cfg.description || '';
    this.editingIsPublic = cfg.is_public || false;
    this.isModalOpen.set(true);
  }

  saveConfig(): void {
    if (!this.editingKey.trim() || this.editingValue === undefined) {
      this.toastService.show('Vui lòng nhập đầy đủ tên tham số và giá trị', 'error');
      return;
    }

    this.configService.updateConfig(this.editingKey.trim().toUpperCase(), {
      config_value: this.editingValue,
      data_type: this.editingDataType,
      description: this.editingDescription,
      is_public: this.editingIsPublic
    }).subscribe({
      next: () => {
        this.toastService.show('Lưu tham số cấu hình thành công', 'success');
        this.isModalOpen.set(false);
        this.loadConfigs();
      },
      error: (err) => {
        this.toastService.show(err.error?.message || 'Lưu cấu hình thất bại', 'error');
      }
    });
  }
}
