import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { AdminRole, RbacService } from '../../services/rbac.service';
import { UsersService } from '../../services/users.service';
import { BillingService } from '../../services/billing.service';
import {
  AccessCatalog,
  AccessControlService,
  AccountOverride,
  CatalogModule,
  EntitlementValue,
  LearnerFeature,
  OverrideDraft
} from '../../services/access-control.service';
import { UserProfileItem } from '../../models/user-profile.model';
import { PlanModel } from '../../models/billing.model';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { TabItem, UI_KIT } from '../../shared/ui';

interface PlanColumn {
  code: string;
  label: string;
  isActive: boolean;
}

interface FeatureEntry {
  code: string;
  label: string;
  description: string;
  groupLabel: string;
  scope: 'STAFF' | 'LEARNER';
  staffModule: CatalogModule | null;
  learnerFeature: LearnerFeature | null;
}

const permissionKey = (moduleCode: string, actionCode: string) => `${moduleCode}.${actionCode}`;

@Component({
  selector: 'app-access-control',
  standalone: true,
  imports: [FormsModule, DatePipe, MatIconModule, PageHeaderComponent, FormFieldComponent, ErrorStateComponent, LabelPipe, ...UI_KIT],
  templateUrl: './access-control.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccessControlComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly rbacService = inject(RbacService);
  private readonly usersService = inject(UsersService);
  private readonly billingService = inject(BillingService);
  private readonly accessService = inject(AccessControlService);
  private readonly toast = inject(ToastService);

  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly catalog = signal<AccessCatalog | null>(null);
  readonly roles = signal<AdminRole[]>([]);
  readonly users = signal<UserProfileItem[]>([]);
  readonly plans = signal<PlanModel[]>([]);

  readonly activeTab = signal<string>('roles');
  readonly tabs = computed<TabItem[]>(() => [
    { id: 'roles', label: 'Theo vai trò', count: this.roles().length },
    { id: 'accounts', label: 'Theo tài khoản', count: this.users().length },
    { id: 'plans', label: 'Theo gói đăng ký', count: this.planColumns().length },
    { id: 'features', label: 'Theo chức năng', count: this.featureEntries().length }
  ]);

  readonly selectedRoleId = signal<number | null>(null);
  readonly roleDraft = signal<Set<string>>(new Set());
  readonly isSavingRole = signal(false);
  readonly isCreateRoleOpen = signal(false);
  readonly isCreatingRole = signal(false);
  readonly deletingRoleId = signal<number | null>(null);
  newRoleCode = '';
  newRoleName = '';
  newRoleDescription = '';

  readonly isCreateStaffOpen = signal(false);
  readonly isCreatingStaff = signal(false);
  readonly isUpdatingStaff = signal(false);
  newStaffUsername = '';
  newStaffEmail = '';
  newStaffPassword = '';
  newStaffRoleId: number | null = null;
  editStaffRoleId: number | null = null;

  readonly accountQuery = signal('');
  readonly accountType = signal<string>('ALL');
  readonly selectedUserId = signal<number | null>(null);
  readonly isOverrideOpen = signal(false);
  readonly isSavingOverride = signal(false);
  readonly removingOverrideId = signal<string | null>(null);
  overrideDraft: OverrideDraft = this.emptyOverrideDraft();

  readonly entitlementDraft = signal<Record<string, Record<string, EntitlementValue>>>({});
  readonly savingPlanCode = signal<string | null>(null);

  readonly featureQuery = signal('');
  readonly featureScope = signal<string>('ALL');
  readonly selectedFeatureCode = signal<string | null>(null);
  readonly savingFeatureCode = signal<string | null>(null);

  readonly actions = computed(() => this.catalog()?.actions ?? []);
  readonly moduleGroups = computed(() => this.catalog()?.moduleGroups ?? []);
  readonly allModules = computed(() => this.moduleGroups().flatMap((group) => group.modules));
  readonly totalPermissionCount = computed(() => this.allModules().reduce((sum, module) => sum + module.actions.length, 0));

  readonly selectedRole = computed(() => this.roles().find((role) => role.id === this.selectedRoleId()) ?? null);
  readonly isFullAccessRole = computed(() => this.selectedRole()?.role_code === 'SUPER_ADMIN');
  readonly savedRoleKeys = computed(() => this.keysOfRole(this.selectedRole()));
  readonly roleDraftCount = computed(() => (this.isFullAccessRole() ? this.totalPermissionCount() : this.roleDraft().size));
  readonly isRoleDirty = computed(() => {
    const saved = this.savedRoleKeys();
    const draft = this.roleDraft();
    if (saved.size !== draft.size) return true;
    for (const key of draft) {
      if (!saved.has(key)) return true;
    }
    return false;
  });

  readonly accountTypeTabs = computed<TabItem[]>(() => [
    { id: 'ALL', label: 'Tất cả' },
    ...(this.catalog()?.accountTypes ?? []).map((type) => ({ id: type.code, label: type.label }))
  ]);
  readonly filteredUsers = computed(() => {
    const term = this.accountQuery().trim().toLowerCase();
    const type = (this.catalog()?.accountTypes ?? []).find((item) => item.code === this.accountType());
    return this.users().filter((user) => {
      if (type && !type.roles.includes(user.role)) return false;
      if (!term) return true;
      return user.username.toLowerCase().includes(term) || user.email.toLowerCase().includes(term);
    });
  });
  readonly selectedUser = computed(() => this.users().find((user) => user.id === this.selectedUserId()) ?? null);
  readonly selectedUserIsStaff = computed(() => {
    const user = this.selectedUser();
    return !!user && (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN' || user.role === 'MODERATOR' || !!user.role_id);
  });
  readonly selectedUserRole = computed(() => {
    const user = this.selectedUser();
    if (!user) return null;
    return (
      this.roles().find((role) => role.id === user.role_id) ??
      this.roles().find((role) => role.role_code === user.role) ??
      null
    );
  });
  readonly selectedUserRoleKeys = computed(() => this.keysOfRole(this.selectedUserRole()));
  readonly selectedUserPlanCode = computed(() => {
    const user = this.selectedUser();
    const active = (user?.user_subscriptions ?? []).find((subscription) => subscription.status === 'ACTIVE');
    return active?.plan?.plan_code ?? this.catalog()?.freeTier.code ?? '';
  });
  readonly selectedUserPlanLabel = computed(() => {
    const code = this.selectedUserPlanCode();
    return this.planColumns().find((column) => column.code === code)?.label ?? code;
  });
  readonly selectedUserOverrides = computed(() => {
    const user = this.selectedUser();
    if (!user) return [];
    return (this.catalog()?.accountOverrides ?? []).filter((override) => override.username === user.username);
  });

  readonly planColumns = computed<PlanColumn[]>(() => {
    const catalog = this.catalog();
    if (!catalog) return [];
    return [
      { code: catalog.freeTier.code, label: catalog.freeTier.label, isActive: true },
      ...this.plans().map((plan) => ({ code: plan.plan_code, label: plan.name, isActive: plan.is_active }))
    ];
  });
  readonly learnerFeatureGroups = computed(() => this.catalog()?.learnerFeatureGroups ?? []);
  readonly allLearnerFeatures = computed(() => this.learnerFeatureGroups().flatMap((group) => group.features));

  readonly featureEntries = computed<FeatureEntry[]>(() => [
    ...this.moduleGroups().flatMap((group) =>
      group.modules.map((module) => ({
        code: module.code,
        label: module.label,
        description: module.description,
        groupLabel: group.label,
        scope: 'STAFF' as const,
        staffModule: module,
        learnerFeature: null
      }))
    ),
    ...this.learnerFeatureGroups().flatMap((group) =>
      group.features.map((feature) => ({
        code: feature.code,
        label: feature.label,
        description: feature.description,
        groupLabel: group.label,
        scope: 'LEARNER' as const,
        staffModule: null,
        learnerFeature: feature
      }))
    )
  ]);
  readonly filteredFeatures = computed(() => {
    const term = this.featureQuery().trim().toLowerCase();
    const scope = this.featureScope();
    return this.featureEntries().filter((entry) => {
      if (scope !== 'ALL' && entry.scope !== scope) return false;
      if (!term) return true;
      return entry.label.toLowerCase().includes(term) || entry.code.toLowerCase().includes(term);
    });
  });
  readonly selectedFeature = computed(
    () => this.featureEntries().find((entry) => entry.code === this.selectedFeatureCode()) ?? null
  );
  readonly selectedFeatureOverrides = computed(() => {
    const feature = this.selectedFeature();
    if (!feature) return [];
    return (this.catalog()?.accountOverrides ?? []).filter(
      (override) => override.target === feature.code || override.target.startsWith(`${feature.code}.`)
    );
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    forkJoin({
      catalog: this.accessService.loadCatalog(),
      roles: this.rbacService.getRoles(),
      users: this.usersService.getUsers(),
      plans: this.billingService.getPlans()
    }).subscribe({
      next: ({ catalog, roles, users, plans }) => {
        this.catalog.set(catalog);
        this.roles.set(roles.data ?? []);
        this.users.set(users.data ?? []);
        this.plans.set(plans.data ?? []);
        this.entitlementDraft.set(structuredClone(catalog.planEntitlements));
        const currentRole = this.selectedRoleId();
        this.selectRole(this.roles().find((role) => role.id === currentRole) ?? this.roles()[0] ?? null);
        const queryUserId = Number(this.route.snapshot.queryParamMap.get('userId') || 0);
        if (queryUserId > 0) {
          this.activeTab.set('accounts');
          const matchedUser = this.users().find((u) => u.id === queryUserId) ?? null;
          if (matchedUser) {
            this.selectUser(matchedUser);
          } else {
            this.usersService.getUser(queryUserId).subscribe({
              next: (uRes) => {
                if (uRes.data) {
                  this.users.update((list) => [uRes.data, ...list]);
                  this.selectUser(uRes.data);
                }
              }
            });
          }
        } else if (!this.selectedUser()) {
          this.selectUser(this.users()[0] ?? null);
        }
        if (!this.selectedFeature()) this.selectedFeatureCode.set(this.featureEntries()[0]?.code ?? null);
        this.isLoading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.messageOf(error, 'Không tải được dữ liệu phân quyền'));
        this.isLoading.set(false);
      }
    });
  }

  permissionCountOf(role: AdminRole): number {
    return role.role_code === 'SUPER_ADMIN' ? this.totalPermissionCount() : (role.admin_permissions?.length ?? 0);
  }

  accountCountOf(role: AdminRole): number {
    return this.users().filter((user) => user.role_id === role.id || user.role === role.role_code).length;
  }

  selectRole(role: AdminRole | null): void {
    this.selectedRoleId.set(role?.id ?? null);
    this.roleDraft.set(new Set(this.keysOfRole(role)));
  }

  moduleSupports(module: CatalogModule, actionCode: string): boolean {
    return module.actions.includes(actionCode);
  }

  isGranted(moduleCode: string, actionCode: string): boolean {
    return this.isFullAccessRole() || this.roleDraft().has(permissionKey(moduleCode, actionCode));
  }

  togglePermission(moduleCode: string, actionCode: string): void {
    const next = new Set(this.roleDraft());
    const key = permissionKey(moduleCode, actionCode);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    this.roleDraft.set(next);
  }

  moduleGrantedCount(module: CatalogModule): number {
    if (this.isFullAccessRole()) return module.actions.length;
    return module.actions.filter((action) => this.roleDraft().has(permissionKey(module.code, action))).length;
  }

  toggleModule(module: CatalogModule): void {
    const next = new Set(this.roleDraft());
    const grantAll = this.moduleGrantedCount(module) < module.actions.length;
    for (const action of module.actions) {
      const key = permissionKey(module.code, action);
      if (grantAll) {
        next.add(key);
      } else {
        next.delete(key);
      }
    }
    this.roleDraft.set(next);
  }

  resetRoleDraft(): void {
    this.roleDraft.set(new Set(this.savedRoleKeys()));
  }

  saveRole(): void {
    const role = this.selectedRole();
    if (!role || this.isFullAccessRole()) return;
    const permissions = [...this.roleDraft()].map((key) => {
      const [module, action] = key.split('.');
      return { module, action };
    });
    this.isSavingRole.set(true);
    this.rbacService.updateRolePermissions(role.id, permissions).subscribe({
      next: (response) => {
        const updated = response.data;
        this.roles.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.selectRole(updated);
        this.isSavingRole.set(false);
        this.toast.show(`Đã lưu quyền của vai trò ${updated.name}`, 'success');
      },
      error: (error: HttpErrorResponse) => {
        this.isSavingRole.set(false);
        this.toast.show(this.messageOf(error, 'Không lưu được quyền của vai trò'), 'error');
      }
    });
  }

  openCreateRole(): void {
    this.newRoleCode = '';
    this.newRoleName = '';
    this.newRoleDescription = '';
    this.isCreateRoleOpen.set(true);
  }

  createRole(): void {
    if (!this.newRoleCode.trim() || !this.newRoleName.trim()) {
      this.toast.show('Hãy nhập mã và tên vai trò', 'error');
      return;
    }
    this.isCreatingRole.set(true);
    this.rbacService
      .createRole({
        role_code: this.newRoleCode.trim().toUpperCase(),
        name: this.newRoleName.trim(),
        description: this.newRoleDescription.trim()
      })
      .subscribe({
        next: (response) => {
          this.isCreatingRole.set(false);
          this.isCreateRoleOpen.set(false);
          this.roles.update((list) => [...list, { ...response.data, admin_permissions: [] }]);
          this.selectRole(response.data);
          this.toast.show('Đã tạo vai trò', 'success');
        },
        error: (error: HttpErrorResponse) => {
          this.isCreatingRole.set(false);
          this.toast.show(this.messageOf(error, 'Không tạo được vai trò'), 'error');
        }
      });
  }

  deleteRole(role: AdminRole): void {
    if (role.is_system || role.role_code === 'SUPER_ADMIN') return;
    this.deletingRoleId.set(role.id);
    this.rbacService.deleteRole(role.id).subscribe({
      next: () => {
        this.deletingRoleId.set(null);
        this.roles.update((list) => list.filter((item) => item.id !== role.id));
        if (this.selectedRoleId() === role.id) {
          this.selectRole(this.roles()[0] ?? null);
        }
        this.toast.show(`Đã xóa vai trò ${role.name}`, 'success');
      },
      error: (error: HttpErrorResponse) => {
        this.deletingRoleId.set(null);
        this.toast.show(this.messageOf(error, 'Không xóa được vai trò'), 'error');
      }
    });
  }

  selectUser(user: UserProfileItem | null): void {
    this.selectedUserId.set(user?.id ?? null);
    this.editStaffRoleId = user?.role_id ?? null;
  }

  openCreateStaff(): void {
    this.newStaffUsername = '';
    this.newStaffEmail = '';
    this.newStaffPassword = '';
    const defaultRole = this.roles().find((r) => r.role_code !== 'SUPER_ADMIN') ?? this.roles()[0] ?? null;
    this.newStaffRoleId = defaultRole ? defaultRole.id : null;
    this.isCreateStaffOpen.set(true);
  }

  createStaff(): void {
    if (!this.newStaffUsername.trim() || !this.newStaffEmail.trim() || this.newStaffPassword.length < 8 || !this.newStaffRoleId) {
      this.toast.show('Vui lòng nhập đủ tên, email, mật khẩu (>=8 ký tự) và vai trò', 'error');
      return;
    }
    this.isCreatingStaff.set(true);
    this.usersService
      .createAccount({
        username: this.newStaffUsername.trim(),
        email: this.newStaffEmail.trim(),
        password: this.newStaffPassword,
        role_id: this.newStaffRoleId,
        status: 'ACTIVE'
      })
      .subscribe({
        next: (response) => {
          this.isCreatingStaff.set(false);
          this.isCreateStaffOpen.set(false);
          const created = response.data;
          this.users.update((list) => [created, ...list]);
          this.selectUser(created);
          this.toast.show('Đã tạo tài khoản nhân viên', 'success');
        },
        error: (error: HttpErrorResponse) => {
          this.isCreatingStaff.set(false);
          this.toast.show(this.messageOf(error, 'Không tạo được nhân viên'), 'error');
        }
      });
  }

  assignStaffRole(user: UserProfileItem): void {
    if (!this.editStaffRoleId) {
      this.toast.show('Vui lòng chọn vai trò', 'error');
      return;
    }
    this.isUpdatingStaff.set(true);
    this.usersService.updateAccount(user.id, { role_id: this.editStaffRoleId }).subscribe({
      next: (response) => {
        this.isUpdatingStaff.set(false);
        const updated = response.data;
        this.users.update((list) => list.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
        this.selectUser(updated);
        this.toast.show('Đã cập nhật vai trò nhân viên', 'success');
      },
      error: (error: HttpErrorResponse) => {
        this.isUpdatingStaff.set(false);
        this.toast.show(this.messageOf(error, 'Không cập nhật được vai trò'), 'error');
      }
    });
  }

  toggleAccountStatus(user: UserProfileItem): void {
    const nextStatus = user.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
    this.isUpdatingStaff.set(true);
    this.usersService.updateAccount(user.id, { status: nextStatus }).subscribe({
      next: (response) => {
        this.isUpdatingStaff.set(false);
        const updated = response.data;
        this.users.update((list) => list.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
        this.toast.show(nextStatus === 'ACTIVE' ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản', 'success');
      },
      error: (error: HttpErrorResponse) => {
        this.isUpdatingStaff.set(false);
        this.toast.show(this.messageOf(error, 'Không đổi được trạng thái tài khoản'), 'error');
      }
    });
  }

  userGrantedActions(module: CatalogModule): string[] {
    if (this.selectedUserRole()?.role_code === 'SUPER_ADMIN') return module.actions;
    return module.actions.filter((action) => this.selectedUserRoleKeys().has(permissionKey(module.code, action)));
  }

  entitlementOf(planCode: string, featureCode: string): EntitlementValue {
    return this.entitlementDraft()[planCode]?.[featureCode] ?? null;
  }

  hasEntitlement(planCode: string, featureCode: string): boolean {
    const plan = this.entitlementDraft()[planCode];
    return !!plan && featureCode in plan;
  }

  setEntitlement(planCode: string, featureCode: string, value: EntitlementValue): void {
    this.entitlementDraft.update((draft) => ({
      ...draft,
      [planCode]: { ...(draft[planCode] ?? {}), [featureCode]: value }
    }));
  }

  isPlanDirty(planCode: string): boolean {
    const saved = this.catalog()?.planEntitlements[planCode] ?? {};
    const draft = this.entitlementDraft()[planCode] ?? {};
    return JSON.stringify(saved) !== JSON.stringify(draft);
  }

  savePlan(planCode: string): void {
    this.savingPlanCode.set(planCode);
    this.accessService.updatePlanEntitlements(planCode, this.entitlementDraft()[planCode] ?? {}).subscribe({
      next: () => {
        this.savingPlanCode.set(null);
        this.toast.show('Đã lưu quyền lợi của gói', 'success');
        this.loadAll();
      },
      error: (error: HttpErrorResponse) => {
        this.savingPlanCode.set(null);
        this.toast.show(this.messageOf(error, 'Không lưu được quyền lợi của gói'), 'error');
      }
    });
  }

  formatEntitlement(feature: LearnerFeature, value: EntitlementValue): string {
    if (feature.kind === 'BOOLEAN') return value ? 'Có' : 'Không';
    if (feature.kind === 'LIMIT') return value === null ? 'Không giới hạn' : `${value} ${feature.unit ?? ''}`.trim();
    return value === null ? '—' : String(value);
  }

  targetLabel(target: string): string {
    const [moduleCode, actionCode] = target.split('.');
    const module = this.allModules().find((item) => item.code === moduleCode);
    if (module) {
      const action = this.actions().find((item) => item.code === actionCode);
      return action ? `${module.label} · ${action.label}` : module.label;
    }
    return this.allLearnerFeatures().find((feature) => feature.code === target)?.label ?? target;
  }

  effectLabel(effect: string): string {
    return (this.catalog()?.overrideEffects ?? []).find((item) => item.code === effect)?.label ?? effect;
  }

  overrideTargets(): { value: string; label: string }[] {
    if (this.overrideDraft.scope === 'STAFF') {
      return this.allModules().flatMap((module) =>
        module.actions.map((action) => ({
          value: permissionKey(module.code, action),
          label: this.targetLabel(permissionKey(module.code, action))
        }))
      );
    }
    return this.allLearnerFeatures().map((feature) => ({ value: feature.code, label: feature.label }));
  }

  openOverride(): void {
    this.overrideDraft = this.emptyOverrideDraft();
    this.overrideDraft.scope = 'LEARNER';
    this.isOverrideOpen.set(true);
  }

  saveOverride(): void {
    const user = this.selectedUser();
    if (!user) return;
    if (!this.overrideDraft.target || !this.overrideDraft.reason.trim()) {
      this.toast.show('Hãy chọn quyền và nhập lý do', 'error');
      return;
    }
    this.isSavingOverride.set(true);
    this.accessService.createAccountOverride(user.id, this.overrideDraft).subscribe({
      next: () => {
        this.isSavingOverride.set(false);
        this.isOverrideOpen.set(false);
        this.toast.show('Đã thêm ngoại lệ cho tài khoản', 'success');
        this.loadAll();
      },
      error: (error: HttpErrorResponse) => {
        this.isSavingOverride.set(false);
        this.toast.show(this.messageOf(error, 'Không thêm được ngoại lệ'), 'error');
      }
    });
  }

  removeOverride(override: AccountOverride): void {
    const user = this.selectedUser();
    if (!user) return;
    this.removingOverrideId.set(override.id);
    this.accessService.deleteAccountOverride(user.id, override.id).subscribe({
      next: () => {
        this.removingOverrideId.set(null);
        this.toast.show('Đã gỡ ngoại lệ', 'success');
        this.loadAll();
      },
      error: (error: HttpErrorResponse) => {
        this.removingOverrideId.set(null);
        this.toast.show(this.messageOf(error, 'Không gỡ được ngoại lệ'), 'error');
      }
    });
  }

  isFeatureEnabled(code: string): boolean {
    return this.catalog()?.featureStates[code]?.enabled ?? true;
  }

  featureNote(code: string): string | null {
    return this.catalog()?.featureStates[code]?.note ?? null;
  }

  toggleFeature(code: string, enabled: boolean): void {
    this.savingFeatureCode.set(code);
    this.accessService.updateFeatureState(code, enabled).subscribe({
      next: () => {
        this.savingFeatureCode.set(null);
        this.toast.show(enabled ? 'Đã bật chức năng' : 'Đã tắt chức năng', 'success');
        this.loadAll();
      },
      error: (error: HttpErrorResponse) => {
        this.savingFeatureCode.set(null);
        this.catalog.update((catalog) => (catalog ? { ...catalog } : catalog));
        this.toast.show(this.messageOf(error, 'Không đổi được trạng thái chức năng'), 'error');
      }
    });
  }

  roleHasAction(role: AdminRole, moduleCode: string, actionCode: string): boolean {
    if (role.role_code === 'SUPER_ADMIN') return true;
    return (role.admin_permissions ?? []).some(
      (permission) => permission.module === moduleCode && (permission.action === actionCode || permission.action === 'ALL')
    );
  }

  editRoleFromFeature(role: AdminRole): void {
    this.selectRole(role);
    this.activeTab.set('roles');
  }

  openAccount(username: string): void {
    const user = this.users().find((item) => item.username === username);
    if (!user) return;
    this.selectedUserId.set(user.id);
    this.activeTab.set('accounts');
  }

  private keysOfRole(role: AdminRole | null): Set<string> {
    return new Set((role?.admin_permissions ?? []).map((permission) => permissionKey(permission.module, permission.action)));
  }

  private emptyOverrideDraft(): OverrideDraft {
    return { scope: 'LEARNER', target: '', effect: 'GRANT', value: null, durationDays: 30, reason: '' };
  }

  private messageOf(error: HttpErrorResponse, fallback: string): string {
    const serverMessage = error?.error?.error?.message || error?.error?.message;
    if (serverMessage) return serverMessage;
    if (error?.status === 404) return `${fallback}: máy chủ chưa có chức năng này (404)`;
    if (error?.status === 403) return `${fallback}: tài khoản của bạn không có quyền này (403)`;
    return fallback;
  }
}
