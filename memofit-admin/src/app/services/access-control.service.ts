import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface CatalogAction {
  code: string;
  label: string;
}

export interface CatalogModule {
  code: string;
  label: string;
  description: string;
  actions: string[];
}

export interface CatalogModuleGroup {
  code: string;
  label: string;
  modules: CatalogModule[];
}

export type FeatureKind = 'BOOLEAN' | 'LIMIT' | 'SCOPE';
export type EntitlementValue = boolean | number | string | null;

export interface LearnerFeature {
  code: string;
  label: string;
  description: string;
  kind: FeatureKind;
  unit?: string;
  options?: string[];
}

export interface LearnerFeatureGroup {
  code: string;
  label: string;
  features: LearnerFeature[];
}

export interface AccountType {
  code: string;
  label: string;
  roles: string[];
}

export interface AccountOverride {
  id: string;
  username: string;
  scope: string;
  target: string;
  effect: string;
  value: string | null;
  reason: string;
  expiresAt: string | null;
  grantedBy: string;
}

export interface OverrideDraft {
  scope: string;
  target: string;
  effect: string;
  value: string | null;
  durationDays: number | null;
  reason: string;
}

export interface AccessCatalog {
  actions: CatalogAction[];
  moduleGroups: CatalogModuleGroup[];
  accountTypes: AccountType[];
  freeTier: { code: string; label: string };
  learnerFeatureGroups: LearnerFeatureGroup[];
  planEntitlements: Record<string, Record<string, EntitlementValue>>;
  featureStates: Record<string, { enabled: boolean; note?: string }>;
  overrideEffects: { code: string; label: string }[];
  overrideDurations: { days: number | null; label: string }[];
  accountOverrides: AccountOverride[];
}

@Injectable({ providedIn: 'root' })
export class AccessControlService {
  private readonly http = inject(HttpClient);
  private readonly baseApi = `${environment.apiUrl}/rbac`;

  loadCatalog(): Observable<AccessCatalog> {
    return this.http
      .get<ApiResponse<AccessCatalog>>(`${this.baseApi}/catalog`)
      .pipe(map((response) => response.data));
  }

  createAccountOverride(userId: number, draft: OverrideDraft): Observable<ApiResponse<AccountOverride>> {
    return this.http.post<ApiResponse<AccountOverride>>(`${this.baseApi}/accounts/${userId}/overrides`, draft);
  }

  deleteAccountOverride(userId: number, overrideId: string): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.baseApi}/accounts/${userId}/overrides/${overrideId}`);
  }

  updatePlanEntitlements(
    planCode: string,
    entitlements: Record<string, EntitlementValue>
  ): Observable<ApiResponse<Record<string, EntitlementValue>>> {
    return this.http.put<ApiResponse<Record<string, EntitlementValue>>>(`${this.baseApi}/plan-entitlements/${planCode}`, {
      entitlements
    });
  }

  updateFeatureState(featureCode: string, enabled: boolean): Observable<ApiResponse<{ enabled: boolean }>> {
    return this.http.put<ApiResponse<{ enabled: boolean }>>(`${this.baseApi}/features/${featureCode}`, { enabled });
  }
}
