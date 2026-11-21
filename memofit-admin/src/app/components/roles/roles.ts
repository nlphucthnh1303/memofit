import { Component, inject, signal, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RbacService, AdminRole } from '../../services/rbac.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DataToolbarComponent, ColumnOption } from '../../shared/components/data-toolbar/data-toolbar.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';

import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, DataToolbarComponent, FormFieldComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './roles.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RolesComponent implements OnInit {
  private rbacService = inject(RbacService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  readonly roles = signal<AdminRole[]>([]);
  readonly filteredRoles = signal<AdminRole[]>([]);
  readonly searchKeyword = signal<string>('');
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedRole = signal<AdminRole | null>(null);
  readonly isCreateModalOpen = signal<boolean>(false);
  readonly isMatrixModalOpen = signal<boolean>(false);

  newRoleCode = '';
  newRoleName = '';
  newRoleDescription = '';

  readonly modules = ['USERS', 'VOCABULARY', 'ORDERS', 'CURRICULUM', 'AI_STUDIO'];
  readonly actions = ['CREATE', 'READ', 'UPDATE', 'DELETE', 'APPROVE'];
  permissionMap: Record<string, boolean> = {};

  readonly columns = signal<ColumnOption[]>([
    { key: 'role_code', label: 'Mã vai trò', visible: true },
    { key: 'name', label: 'Tên hiển thị', visible: true },
    { key: 'description', label: 'Mô tả', visible: true },
    { key: 'is_system', label: 'Hệ thống', visible: true },
    { key: 'permissions', label: 'Số quyền', visible: true }
  ]);

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.rbacService.getRoles().subscribe({
      next: (res) => {
        const data = res.data || res;
        this.roles.set(data);
        this.applyFilter();
        this.isLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách vai trò');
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
      this.filteredRoles.set(this.roles());
      return;
    }
    const filtered = this.roles().filter(
      (r) =>
        r.role_code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        (r.description && r.description.toLowerCase().includes(q))
    );
    this.filteredRoles.set(filtered);
  }

  openCreateModal(): void {
    this.newRoleCode = '';
    this.newRoleName = '';
    this.newRoleDescription = '';
    this.isCreateModalOpen.set(true);
  }

  createRole(): void {
    if (!this.newRoleCode.trim() || !this.newRoleName.trim()) {
      this.toastService.show('Vui lòng nhập mã và tên vai trò', 'error');
      return;
    }

    this.rbacService.createRole({
      role_code: this.newRoleCode.trim().toUpperCase(),
      name: this.newRoleName.trim(),
      description: this.newRoleDescription.trim()
    }).subscribe({
      next: () => {
        this.toastService.show('Tạo vai trò mới thành công', 'success');
        this.isCreateModalOpen.set(false);
        this.loadRoles();
      },
      error: (err) => {
        this.toastService.show(err.error?.message || 'Tạo vai trò thất bại', 'error');
      }
    });
  }

  openPermissionMatrix(role: AdminRole): void {
    this.selectedRole.set(role);
    this.permissionMap = {};

    if (role.admin_permissions) {
      for (const p of role.admin_permissions) {
        this.permissionMap[`${p.module}_${p.action}`] = true;
      }
    }

    this.isMatrixModalOpen.set(true);
  }

  togglePermission(module: string, action: string): void {
    const key = `${module}_${action}`;
    this.permissionMap[key] = !this.permissionMap[key];
  }

  savePermissions(): void {
    const role = this.selectedRole();
    if (!role) return;

    const list: { module: string; action: string }[] = [];
    for (const mod of this.modules) {
      for (const act of this.actions) {
        if (this.permissionMap[`${mod}_${act}`]) {
          list.push({ module: mod, action: act });
        }
      }
    }

    this.rbacService.updateRolePermissions(role.id, list).subscribe({
      next: () => {
        this.toastService.show('Cập nhật ma trận phân quyền thành công', 'success');
        this.isMatrixModalOpen.set(false);
        this.loadRoles();
      },
      error: (err) => {
        this.toastService.show(err.error?.message || 'Cập nhật phân quyền thất bại', 'error');
      }
    });
  }
}
