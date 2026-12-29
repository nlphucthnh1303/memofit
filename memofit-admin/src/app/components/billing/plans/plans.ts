import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { BillingService, PlanModel } from '../../../services/billing.service';
import { ReferenceDataService } from '../../../services/reference-data.service';
import { BusinessReference } from '../../../models/business-reference.model';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { DialogService } from '../../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../../shared/ui/dialog/confirm-dialog.component';
import { UI_KIT } from '../../../shared/ui';

interface PlanForm {
  plan_code: string;
  name: string;
  description: string;
  duration_days: number | null;
  billing_cycle: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'LIFETIME';
  price: number | null;
  discount_price: number | null;
  ai_daily_limit: number | null;
  allowed_menus: string[];
  features: string[];
  is_active: boolean;
}

const emptyPlanForm = (): PlanForm => ({
  plan_code: '',
  name: '',
  description: '',
  duration_days: null,
  billing_cycle: 'MONTHLY',
  price: null,
  discount_price: null,
  ai_daily_limit: null,
  allowed_menus: ['dashboard', 'foundation', 'srs', 'listening', 'reading', 'speaking', 'writing', 'exam'],
  features: [''],
  is_active: true
});

@Component({
  selector: 'app-billing-plans',
  standalone: true,
  imports: [FormsModule, ErrorStateComponent, PageHeaderComponent, FormFieldComponent, ...UI_KIT],
  templateUrl: './plans.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlansComponent implements OnInit {
  private readonly billingService = inject(BillingService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly plans = signal<PlanModel[]>([]);
  readonly reference = signal<BusinessReference | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isModalOpen = signal(false);
  readonly isSaving = signal(false);
  readonly editingPlanId = signal<number | null>(null);
  readonly form = signal<PlanForm>(emptyPlanForm());
  readonly pendingToggleId = signal<number | null>(null);

  readonly sortedPlans = computed(() => [...this.plans()].sort((a, b) => a.duration_days - b.duration_days));
  readonly activeCount = computed(() => this.plans().filter((plan) => plan.is_active).length);
  readonly isCustomDuration = computed(() => {
    const days = this.form().duration_days;
    const presets = this.reference()?.planDurations ?? [];
    return days !== null && !presets.some((preset) => preset.days === days);
  });
  readonly customDurationSelected = signal(false);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.referenceData.load<BusinessReference>('business-reference').subscribe({
      next: (data) => this.reference.set(data),
      error: () => this.reference.set(null)
    });
    this.loadPlans();
  }

  loadPlans(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.billingService.getPlans().subscribe({
      next: (res) => {
        this.plans.set(res.data || []);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải dữ liệu gói cước'));
        this.isLoading.set(false);
      }
    });
  }

  featuresOf(plan: PlanModel): string[] {
    return Array.isArray(plan.features) ? plan.features : [];
  }

  salePrice(plan: PlanModel): number {
    return plan.discount_price ?? plan.price;
  }

  savingPercent(plan: PlanModel): number {
    if (!plan.discount_price || plan.price <= 0) return 0;
    return Math.round(((plan.price - plan.discount_price) / plan.price) * 100);
  }

  monthlyPrice(plan: PlanModel): number {
    const months = plan.duration_days / 30;
    return months > 0 ? Math.round(this.salePrice(plan) / months) : this.salePrice(plan);
  }

  durationLabel(days: number): string {
    const preset = this.reference()?.planDurations.find((item) => item.days === days);
    return preset ? preset.label : `${days} ngày`;
  }

  openCreateModal(): void {
    this.editingPlanId.set(null);
    this.form.set(emptyPlanForm());
    this.customDurationSelected.set(false);
    this.isModalOpen.set(true);
  }

  openEditModal(plan: PlanModel): void {
    this.editingPlanId.set(plan.id);
    this.form.set({
      plan_code: plan.plan_code,
      name: plan.name,
      description: plan.description || '',
      duration_days: plan.duration_days,
      billing_cycle: plan.billing_cycle || 'MONTHLY',
      price: plan.price,
      discount_price: plan.discount_price ?? null,
      ai_daily_limit: plan.ai_daily_limit ?? null,
      allowed_menus: Array.isArray(plan.allowed_menus) ? [...plan.allowed_menus] : [],
      features: Array.isArray(plan.features) && plan.features.length > 0 ? [...plan.features] : [''],
      is_active: plan.is_active
    });
    this.customDurationSelected.set(false);
    this.isModalOpen.set(true);
  }

  toggleAllowedMenu(menuKey: string, checked: boolean): void {
    this.form.update((current) => {
      const exists = current.allowed_menus.includes(menuKey);
      if (checked && !exists) {
        return { ...current, allowed_menus: [...current.allowed_menus, menuKey] };
      }
      if (!checked && exists) {
        return { ...current, allowed_menus: current.allowed_menus.filter((m) => m !== menuKey) };
      }
      return current;
    });
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.editingPlanId.set(null);
  }

  patchForm(patch: Partial<PlanForm>): void {
    this.form.update((current) => ({ ...current, ...patch }));
  }

  selectDuration(value: unknown): void {
    const days = Number(value);
    if (days < 0) {
      this.customDurationSelected.set(true);
      return;
    }
    this.customDurationSelected.set(false);
    this.patchForm({ duration_days: days });
  }

  setFeature(index: number, text: string): void {
    this.form.update((current) => ({
      ...current,
      features: current.features.map((item, position) => (position === index ? text : item))
    }));
  }

  addFeature(): void {
    this.form.update((current) => ({ ...current, features: [...current.features, ''] }));
  }

  removeFeature(index: number): void {
    this.form.update((current) => {
      const next = current.features.filter((_, position) => position !== index);
      return { ...current, features: next.length > 0 ? next : [''] };
    });
  }

  moveFeature(index: number, direction: number): void {
    this.form.update((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.features.length) return current;
      const next = [...current.features];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, features: next };
    });
  }

  savePlan(): void {
    const value = this.form();
    if (!value.plan_code.trim() || !value.name.trim() || !value.duration_days || value.price === null) {
      this.toast.show('Nhập mã gói, tên gói, thời hạn và giá niêm yết', 'error');
      return;
    }
    const payload: Partial<PlanModel> = {
      plan_code: value.plan_code.trim().toUpperCase(),
      name: value.name.trim(),
      description: value.description.trim(),
      duration_days: Number(value.duration_days),
      billing_cycle: value.billing_cycle,
      price: Number(value.price),
      discount_price: value.discount_price === null ? null : Number(value.discount_price),
      ai_daily_limit: value.ai_daily_limit === null || value.ai_daily_limit === undefined ? null : Number(value.ai_daily_limit),
      allowed_menus: value.allowed_menus,
      features: value.features.map((item) => item.trim()).filter(Boolean),
      is_active: value.is_active
    };
    const editingId = this.editingPlanId();
    const request = editingId ? this.billingService.updatePlan(editingId, payload) : this.billingService.createPlan(payload);
    this.isSaving.set(true);
    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.closeModal();
        this.toast.show(editingId ? 'Đã lưu gói cước' : 'Đã thêm gói cước', 'success');
        this.loadPlans();
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.toast.show(this.readError(err, 'Không lưu được gói cước'), 'error');
      }
    });
  }

  togglePlanStatus(plan: PlanModel, isActive: boolean): void {
    this.pendingToggleId.set(plan.id);
    this.billingService.updatePlan(plan.id, { is_active: isActive }).subscribe({
      next: () => {
        this.pendingToggleId.set(null);
        this.loadPlans();
      },
      error: (err: HttpErrorResponse) => {
        this.pendingToggleId.set(null);
        this.toast.show(this.readError(err, 'Không đổi được trạng thái gói'), 'error');
        this.loadPlans();
      }
    });
  }

  deletePlan(plan: PlanModel): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xóa gói cước',
        message: `Gói ${plan.name} (${plan.plan_code}) sẽ không còn trong danh mục.`,
        type: 'error',
        confirmText: 'Xóa gói'
      }
    });
    dialogRef.afterClosed$.subscribe((confirmed) => {
      if (!confirmed) return;
      this.billingService.deletePlan(plan.id).subscribe({
        next: () => {
          this.toast.show('Đã xóa gói cước', 'success');
          this.loadPlans();
        },
        error: (err: HttpErrorResponse) => this.toast.show(this.readError(err, 'Không xóa được gói cước'), 'error', 6000)
      });
    });
  }

  formatPrice(value: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
