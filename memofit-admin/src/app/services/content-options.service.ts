import { Injectable, inject, signal } from '@angular/core';
import { ReferenceDataService } from './reference-data.service';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type AccessTier = 'FREE' | 'PRO';
export type SkillCode = 'FOUNDATION' | 'LISTENING' | 'READING' | 'SPEAKING' | 'WRITING';

export interface PartOfSpeechOption {
  value: string;
  label: string;
}

export interface ContentOptions {
  cefrLevels: CefrLevel[];
  accessTiers: AccessTier[];
  skills: SkillCode[];
  partsBySkill: Record<SkillCode, string[]>;
  questionTypes: string[];
  choiceQuestionTypes: string[];
  partsOfSpeech: PartOfSpeechOption[];
  pageSizes: number[];
  defaults: {
    pageSize: number;
    unit: { cefrLevel: CefrLevel; accessTier: AccessTier };
    vocabulary: { pos: string };
    template: { skill: SkillCode; part: string; questionType: string; cefrLevel: CefrLevel; accessTier: AccessTier };
    speaking: { part: string; cefrLevel: CefrLevel; accessTier: AccessTier; prepSeconds: number; speakSeconds: number };
    writing: { part: string; cefrLevel: CefrLevel; accessTier: AccessTier; minWords: number; maxWords: number };
  };
}

@Injectable({ providedIn: 'root' })
export class ContentOptionsService {
  private readonly referenceData = inject(ReferenceDataService);

  readonly options = signal<ContentOptions | null>(null);
  readonly loadError = signal<string | null>(null);

  load(onReady?: (options: ContentOptions) => void): void {
    const current = this.options();
    if (current) {
      onReady?.(current);
      return;
    }
    this.referenceData.load<ContentOptions>('content-options').subscribe({
      next: (data) => {
        this.loadError.set(null);
        this.options.set(data);
        onReady?.(data);
      },
      error: () => this.loadError.set('Không tải được danh mục lựa chọn nội dung')
    });
  }
}
