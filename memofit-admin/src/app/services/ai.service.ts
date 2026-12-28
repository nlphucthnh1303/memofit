import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface PromptTemplate {
  id: string;
  title: string;
  model: string;
  temperature: number;
  system_prompt: string;
}

export interface GeneratedPassage {
  title: string;
  level: string;
  content: string;
  target_vocabularies?: string[];
}

export interface QuestionItem {
  id: number;
  vocabulary_id?: number;
  stage_id?: number;
  collection_id?: number | null;
  passage_id?: number | null;
  skill?: 'FOUNDATION' | 'LISTENING' | 'READING' | 'SPEAKING' | 'WRITING';
  toeic_part?: string | null;
  cefr_level?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  toeic_band?: '450' | '650' | '800+' | null;
  grammar_point?: string | null;
  vocabulary_tags?: string[] | null;
  audio_url?: string | null;
  image_url?: string | null;
  transcript?: string | null;
  question_type: string;
  question_text: string;
  correct_answer: string;
  wrong_answers?: string[] | null;
  options?: string[] | null;
  explanation?: string | null;
  access_tier?: 'FREE' | 'PRO';
  is_reference?: boolean;
  template_id?: number | null;
  is_ai_generated: boolean;
  is_approved: boolean;
  moderation_status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejection_reason?: string | null;
  passage?: {
    id: number;
    title: string;
    content: string;
    level?: string;
  } | null;
  template?: {
    id: number;
    question_text: string;
    options?: string[] | null;
    correct_answer: string;
  } | null;
  vocabularies?: {
    word: string;
    meaning: string;
    pos?: string;
  };
  stage?: {
    title: string;
  };
  collection?: {
    id: number;
    title: string;
  };
  _count?: {
    variants: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/ai`;
  private questionsApi = `${environment.apiUrl}/questions`;

  generatePassage(data: { topic: string; targetBand: string; targetWords: string[] }): Observable<ApiResponse<GeneratedPassage>> {
    return this.http.post<ApiResponse<GeneratedPassage>>(`${this.baseApi}/generate-passage`, data);
  }

  generateQuestions(data: {
    vocabularyIds: number[];
    questionType: string;
    autoSave?: boolean;
    stageId?: number | null;
  }): Observable<ApiResponse<QuestionItem[]>> {
    return this.http.post<ApiResponse<QuestionItem[]>>(`${this.baseApi}/generate-questions`, data);
  }

  getPromptTemplates(): Observable<ApiResponse<PromptTemplate[]>> {
    return this.http.get<ApiResponse<PromptTemplate[]>>(`${this.baseApi}/prompt-templates`);
  }

  updatePromptTemplates(templates: PromptTemplate[]): Observable<ApiResponse<PromptTemplate[]>> {
    return this.http.put<ApiResponse<PromptTemplate[]>>(`${this.baseApi}/prompt-templates`, { templates });
  }

  getQuestions(params?: HttpParams | Record<string, string | number | boolean>): Observable<ApiResponse<QuestionItem[]>> {
    return this.http.get<ApiResponse<QuestionItem[]>>(this.questionsApi, { params });
  }

  createQuestion(data: Partial<QuestionItem>): Observable<ApiResponse<QuestionItem>> {
    return this.http.post<ApiResponse<QuestionItem>>(this.questionsApi, data);
  }

  updateQuestion(id: number, data: Partial<QuestionItem>): Observable<ApiResponse<QuestionItem>> {
    return this.http.put<ApiResponse<QuestionItem>>(`${this.questionsApi}/${id}`, data);
  }

  moderateQuestion(id: number, data: Partial<QuestionItem>): Observable<ApiResponse<QuestionItem>> {
    return this.http.put<ApiResponse<QuestionItem>>(`${this.questionsApi}/${id}/moderate`, data);
  }

  deleteQuestion(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.questionsApi}/${id}`);
  }
}
