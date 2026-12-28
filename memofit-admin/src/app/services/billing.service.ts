import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { PlanModel, SubscriptionOrderItem, UserSubscriptionItem } from '../models/billing.model';

export type { PlanModel };

@Injectable({
  providedIn: 'root'
})
export class BillingService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/subscriptions`;

  getPlans(): Observable<ApiResponse<PlanModel[]>> {
    return this.http.get<ApiResponse<PlanModel[]>>(`${this.baseApi}/plans/all`);
  }

  createPlan(data: Partial<PlanModel>): Observable<ApiResponse<PlanModel>> {
    return this.http.post<ApiResponse<PlanModel>>(`${this.baseApi}/plans`, data);
  }

  updatePlan(id: number, data: Partial<PlanModel>): Observable<ApiResponse<PlanModel>> {
    return this.http.put<ApiResponse<PlanModel>>(`${this.baseApi}/plans/${id}`, data);
  }

  deletePlan(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/plans/${id}`);
  }

  getActiveSubscriptions(params?: { page?: number; limit?: number; search?: string }): Observable<ApiResponse<UserSubscriptionItem[]>> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.limit) httpParams = httpParams.set('limit', params.limit);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    return this.http.get<ApiResponse<UserSubscriptionItem[]>>(`${this.baseApi}/admin/active`, { params: httpParams });
  }

  getOrders(params?: { page?: number; limit?: number; status?: string }): Observable<ApiResponse<SubscriptionOrderItem[]>> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.limit) httpParams = httpParams.set('limit', params.limit);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    return this.http.get<ApiResponse<SubscriptionOrderItem[]>>(`${this.baseApi}/admin/orders`, { params: httpParams });
  }

  getSubscriptionsByStatus(params: { status: string; page?: number; limit?: number; search?: string }): Observable<ApiResponse<UserSubscriptionItem[]>> {
    let httpParams = new HttpParams().set('status', params.status);
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.search) httpParams = httpParams.set('search', params.search);
    return this.http.get<ApiResponse<UserSubscriptionItem[]>>(`${this.baseApi}/admin/subscriptions`, { params: httpParams });
  }

  extendSubscription(id: number, days: number): Observable<ApiResponse<UserSubscriptionItem>> {
    return this.http.post<ApiResponse<UserSubscriptionItem>>(`${this.baseApi}/admin/subscriptions/${id}/extend`, { days });
  }

  cancelSubscription(id: number): Observable<ApiResponse<UserSubscriptionItem>> {
    return this.http.post<ApiResponse<UserSubscriptionItem>>(`${this.baseApi}/admin/subscriptions/${id}/cancel`, {});
  }

  reconcileOrder(id: number): Observable<ApiResponse<SubscriptionOrderItem>> {
    return this.http.post<ApiResponse<SubscriptionOrderItem>>(`${this.baseApi}/admin/orders/${id}/reconcile`, {});
  }

  approveOrder(id: number): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseApi}/admin/orders/${id}/approve`, {});
  }

  activateUserPlan(data: { userId: number; planId: number; durationDays?: number }): Observable<ApiResponse<UserSubscriptionItem>> {
    return this.http.post<ApiResponse<UserSubscriptionItem>>(`${this.baseApi}/admin/activate`, data);
  }

  getActivationCodes(): Observable<ApiResponse<unknown[]>> {
    return this.http.get<ApiResponse<unknown[]>>(`${this.baseApi}/admin/activation-codes`);
  }

  createActivationCode(data: { planId: number; durationDays?: number; maxUses?: number; expiresAt?: string | null }): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseApi}/admin/activation-codes`, data);
  }

  revokeActivationCode(id: number): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseApi}/admin/activation-codes/${id}/revoke`, {});
  }

  triggerCronExpire(): Observable<ApiResponse<{ expiredCount?: number; message?: string }>> {
    return this.http.post<ApiResponse<{ expiredCount?: number; message?: string }>>(`${this.baseApi}/admin/cron-expire`, {});
  }
}
