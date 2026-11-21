import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { BillingService, PlanModel } from '../../../services/billing.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-billing-plans',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, ErrorStateComponent, PageHeaderComponent],
  templateUrl: './plans.html'
})
export class PlansComponent implements OnInit {
  private billingService = inject(BillingService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  plans: PlanModel[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  isModalOpen = false;
  editingPlanId: number | null = null;

  formData: {
    plan_code: string;
    name: string;
    description: string;
    duration_days: number;
    price: number;
    discount_price: number | null;
    featuresString: string;
    is_active: boolean;
  } = {
    plan_code: '',
    name: '',
    description: '',
    duration_days: 30,
    price: 99000,
    discount_price: 79000,
    featuresString: '',
    is_active: true
  };

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPlans();
    }
  }

  loadPlans(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.billingService.getPlans().subscribe({
      next: (res) => {
        this.plans = res.data || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.error?.message || err?.error?.message || 'Không thể tải dữ liệu gói cước';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openCreateModal(): void {
    this.editingPlanId = null;
    this.formData = {
      plan_code: '',
      name: '',
      description: '',
      duration_days: 30,
      price: 99000,
      discount_price: 79000,
      featuresString: '',
      is_active: true
    };
    this.isModalOpen = true;
  }

  openEditModal(plan: PlanModel): void {
    this.editingPlanId = plan.id;
    this.formData = {
      plan_code: plan.plan_code,
      name: plan.name,
      description: plan.description || '',
      duration_days: plan.duration_days,
      price: plan.price,
      discount_price: plan.discount_price || null,
      featuresString: Array.isArray(plan.features) ? plan.features.join('\n') : '',
      is_active: plan.is_active
    };
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.editingPlanId = null;
  }

  savePlan(): void {
    const features = this.formData.featuresString
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      plan_code: this.formData.plan_code,
      name: this.formData.name,
      description: this.formData.description,
      duration_days: Number(this.formData.duration_days),
      price: Number(this.formData.price),
      discount_price: this.formData.discount_price ? Number(this.formData.discount_price) : null,
      features,
      is_active: this.formData.is_active
    };

    if (this.editingPlanId) {
      this.billingService.updatePlan(this.editingPlanId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadPlans();
        }
      });
    } else {
      this.billingService.createPlan(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadPlans();
        }
      });
    }
  }

  togglePlanStatus(plan: PlanModel): void {
    this.billingService.updatePlan(plan.id, { is_active: !plan.is_active }).subscribe({
      next: () => this.loadPlans()
    });
  }

  formatPrice(val: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  }
}
