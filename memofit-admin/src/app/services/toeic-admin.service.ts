import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { QuestionItem } from './ai.service';

export interface GrammarNoteItem {
  title: string;
  formula: string;
  explanation: string;
  examples: string[];
}

export interface FoundationVocabItem {
  id: number;
  collection_id?: number | null;
  lesson_id?: number | null;
  word: string;
  pos?: string | null;
  ipa?: string | null;
  meaning: string;
  image_url?: string | null;
  example_sentence?: string | null;
  example_meaning?: string | null;
  collocations?: { pair: string; meaning: string }[] | null;
}

export interface FoundationLessonItem {
  id: number;
  unit_id: number;
  lesson_number: number;
  title: string;
  topic_summary?: string | null;
  image_url?: string | null;
  access_tier: 'FREE' | 'PRO';
  order_index: number;
  totalVocabularies: number;
  masteredCount: number;
  vocabularies: FoundationVocabItem[];
}

export interface FoundationUnitItem {
  id: number;
  collection_id?: number | null;
  unit_number: number;
  title: string;
  description?: string | null;
  cefr_level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  access_tier: 'FREE' | 'PRO';
  image_url?: string | null;
  order_index: number;
  totalLessons: number;
  totalVocabularies: number;
  masteredCount: number;
  grammar_notes: GrammarNoteItem[];
  lessons: FoundationLessonItem[];
}

export interface FoundationTopicItem {
  id: number;
  title: string;
  description?: string | null;
  cefr_level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  access_tier: 'FREE' | 'PRO';
  totalVocabularies: number;
  masteredCount: number;
  grammar_notes: GrammarNoteItem[];
  vocabularies: FoundationVocabItem[];
  exercises: QuestionItem[];
}

export interface CefrLevelMeta {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  title: string;
  description?: string | null;
}

export interface FoundationModulesResponse {
  accessContext: {
    isPro: boolean;
    aiCreditsRemaining: number | null;
    dailyLimit: number | null;
    role: string;
  };
  cefrLevels?: CefrLevelMeta[];
  units: FoundationUnitItem[];
  topics: FoundationTopicItem[];
}

export interface SpeakingPromptItem {
  id: number;
  collection_id?: number | null;
  toeic_part: string;
  title: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  prompt_text: string;
  context_text?: string | null;
  image_url?: string | null;
  audio_url?: string | null;
  prep_seconds: number;
  speak_seconds: number;
  target_keywords?: string[] | null;
  sample_answer?: string | null;
  access_tier: 'FREE' | 'PRO';
  is_reference: boolean;
  collection?: {
    id: number;
    title: string;
  } | null;
}

export interface WritingPromptItem {
  id: number;
  collection_id?: number | null;
  stage_id?: number | null;
  toeic_part?: string | null;
  title: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  prompt_text: string;
  image_url?: string | null;
  access_tier?: 'FREE' | 'PRO';
  is_reference?: boolean;
  target_keywords?: string[] | null;
  outline_hints?: string[] | null;
  model_answer?: string | null;
  min_words: number;
  max_words: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToeicAdminService {
  private http = inject(HttpClient);
  private toeicApi = `${environment.apiUrl}/toeic`;
  private writingPromptsApi = `${environment.apiUrl}/writing-prompts`;
  private vocabApi = `${environment.apiUrl}/vocabularies`;

  getFoundationModules(): Observable<ApiResponse<FoundationModulesResponse>> {
    return this.http.get<ApiResponse<FoundationModulesResponse>>(`${this.toeicApi}/foundation`);
  }

  updateFoundationTopic(
    id: number,
    data: {
      title?: string;
      description?: string | null;
      cefr_level?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
      access_tier?: 'FREE' | 'PRO';
      grammar_notes?: GrammarNoteItem[];
    }
  ): Observable<ApiResponse<FoundationTopicItem>> {
    return this.http.put<ApiResponse<FoundationTopicItem>>(`${this.toeicApi}/foundation/${id}`, data);
  }

  createFoundationUnit(data: {
    collection_id?: number | null;
    unit_number: number;
    title: string;
    description?: string | null;
    cefr_level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    access_tier: 'FREE' | 'PRO';
    image_url?: string | null;
    order_index?: number;
  }): Observable<ApiResponse<FoundationUnitItem>> {
    return this.http.post<ApiResponse<FoundationUnitItem>>(`${this.toeicApi}/foundation-units`, data);
  }

  updateFoundationUnit(
    id: number,
    data: Partial<{
      collection_id: number | null;
      unit_number: number;
      title: string;
      description: string | null;
      cefr_level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
      access_tier: 'FREE' | 'PRO';
      image_url: string | null;
      grammar_notes: GrammarNoteItem[];
      order_index: number;
    }>
  ): Observable<ApiResponse<FoundationUnitItem>> {
    return this.http.put<ApiResponse<FoundationUnitItem>>(`${this.toeicApi}/foundation-units/${id}`, data);
  }

  assignUnitVocabularies(
    unitId: number,
    data: { vocabulary_ids: number[]; lesson_id?: number | null }
  ): Observable<ApiResponse<{ unit_id: number; lesson_id: number; assignedCount: number }>> {
    return this.http.post<ApiResponse<{ unit_id: number; lesson_id: number; assignedCount: number }>>(
      `${this.toeicApi}/foundation-units/${unitId}/vocabularies`,
      data
    );
  }

  updateCefrLevel(
    level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
    data: { title: string; description?: string | null }
  ): Observable<ApiResponse<CefrLevelMeta>> {
    return this.http.put<ApiResponse<CefrLevelMeta>>(`${this.toeicApi}/foundation-levels/${level}`, data);
  }

  deleteFoundationUnit(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.toeicApi}/foundation-units/${id}`);
  }

  createFoundationLesson(data: {
    unit_id: number;
    lesson_number: number;
    title: string;
    topic_summary?: string | null;
    image_url?: string | null;
    access_tier: 'FREE' | 'PRO';
    order_index?: number;
  }): Observable<ApiResponse<FoundationLessonItem>> {
    return this.http.post<ApiResponse<FoundationLessonItem>>(`${this.toeicApi}/foundation-lessons`, data);
  }

  updateFoundationLesson(
    id: number,
    data: Partial<{
      unit_id: number;
      lesson_number: number;
      title: string;
      topic_summary: string | null;
      image_url: string | null;
      access_tier: 'FREE' | 'PRO';
      order_index: number;
    }>
  ): Observable<ApiResponse<FoundationLessonItem>> {
    return this.http.put<ApiResponse<FoundationLessonItem>>(`${this.toeicApi}/foundation-lessons/${id}`, data);
  }

  deleteFoundationLesson(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.toeicApi}/foundation-lessons/${id}`);
  }

  createLessonVocabulary(data: {
    lesson_id: number;
    collection_id?: number | null;
    word: string;
    pos?: string | null;
    ipa?: string | null;
    meaning: string;
    image_url?: string | null;
    example_sentence?: string | null;
    example_meaning?: string | null;
  }): Observable<ApiResponse<FoundationVocabItem>> {
    return this.http.post<ApiResponse<FoundationVocabItem>>(this.vocabApi, data);
  }

  deleteVocabulary(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.vocabApi}/${id}`);
  }

  getReferenceTemplates(params?: { skill?: string; part?: string }): Observable<ApiResponse<QuestionItem[]>> {
    const query: Record<string, string> = {};
    if (params?.skill) query['skill'] = params.skill;
    if (params?.part) query['part'] = params.part;
    return this.http.get<ApiResponse<QuestionItem[]>>(`${this.toeicApi}/templates`, { params: query });
  }

  generateIsomorphicDrafts(
    templateId: number,
    data: {
      count?: number;
      collectionId?: number;
      vocabularyIds?: number[];
      autoSaveDraft?: boolean;
    }
  ): Observable<ApiResponse<QuestionItem[]>> {
    return this.http.post<ApiResponse<QuestionItem[]>>(
      `${this.toeicApi}/templates/${templateId}/generate-isomorphic`,
      data
    );
  }

  importReferenceTemplates(file: File): Observable<ApiResponse<{ importedCount: number; skippedCount: number; errors: string[]; items: QuestionItem[] }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<{ importedCount: number; skippedCount: number; errors: string[]; items: QuestionItem[] }>>(
      `${this.toeicApi}/templates/import`,
      formData
    );
  }

  getSpeakingPrompts(params?: { part?: string; level?: string }): Observable<ApiResponse<SpeakingPromptItem[]>> {
    const query: Record<string, string> = {};
    if (params?.part) query['part'] = params.part;
    if (params?.level) query['level'] = params.level;
    return this.http
      .get<ApiResponse<SpeakingPromptItem[] | { items: SpeakingPromptItem[] }>>(`${this.toeicApi}/speaking-prompts`, {
        params: query
      })
      .pipe(
        map((res) => ({
          ...res,
          data: Array.isArray(res.data) ? res.data : res.data?.items || []
        }))
      );
  }

  createSpeakingPrompt(data: Partial<SpeakingPromptItem>): Observable<ApiResponse<SpeakingPromptItem>> {
    return this.http.post<ApiResponse<SpeakingPromptItem>>(`${this.toeicApi}/speaking-prompts`, data);
  }

  updateSpeakingPrompt(id: number, data: Partial<SpeakingPromptItem>): Observable<ApiResponse<SpeakingPromptItem>> {
    return this.http.put<ApiResponse<SpeakingPromptItem>>(`${this.toeicApi}/speaking-prompts/${id}`, data);
  }

  deleteSpeakingPrompt(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.toeicApi}/speaking-prompts/${id}`);
  }

  getWritingPrompts(params?: { toeicPart?: string; level?: string }): Observable<ApiResponse<WritingPromptItem[]>> {
    const query: Record<string, string> = {};
    if (params?.toeicPart) query['toeicPart'] = params.toeicPart;
    if (params?.level) query['level'] = params.level;
    return this.http.get<ApiResponse<WritingPromptItem[]>>(this.writingPromptsApi, { params: query });
  }

  createWritingPrompt(data: Partial<WritingPromptItem>): Observable<ApiResponse<WritingPromptItem>> {
    return this.http.post<ApiResponse<WritingPromptItem>>(this.writingPromptsApi, data);
  }

  updateWritingPrompt(id: number, data: Partial<WritingPromptItem>): Observable<ApiResponse<WritingPromptItem>> {
    return this.http.put<ApiResponse<WritingPromptItem>>(`${this.writingPromptsApi}/${id}`, data);
  }

  deleteWritingPrompt(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.writingPromptsApi}/${id}`);
  }
}
