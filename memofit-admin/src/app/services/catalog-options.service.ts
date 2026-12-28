import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ReferenceDataService } from './reference-data.service';

export interface ConfigDataTypeOption {
  value: string;
  label: string;
  editor: 'text' | 'number' | 'switch' | 'json';
  aliases: string[];
}

export interface ConfigGroupDefinition {
  id: string;
  label: string;
  prefixes: string[];
}

export interface GeneratorLimits {
  isomorphicDefault: number;
  isomorphicMax: number;
  vocabularyMax: number;
}

export interface CatalogOptions {
  cefrLevels: string[];
  skills: string[];
  accessTiers: string[];
  generatorQuestionTypes: string[];
  geminiModels: string[];
  generatorLimits: GeneratorLimits;
  configDataTypes: ConfigDataTypeOption[];
  configGroups: ConfigGroupDefinition[];
}

interface ApiErrorShape {
  error?: { error?: { message?: string }; message?: string };
  message?: string;
}

export function readApiError(err: unknown, fallback: string): string {
  const shape = err as ApiErrorShape | null;
  return shape?.error?.error?.message || shape?.error?.message || fallback;
}

@Injectable({ providedIn: 'root' })
export class CatalogOptionsService {
  private readonly referenceData = inject(ReferenceDataService);

  load(): Observable<CatalogOptions> {
    return this.referenceData.load<CatalogOptions>('catalog-options');
  }
}
