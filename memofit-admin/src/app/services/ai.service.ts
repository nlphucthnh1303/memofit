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
  question_type: string;
  question_text: string;
  correct_answer: string;
  wrong_answers: string[];
  options: string[];
  is_ai_generated: boolean;
  is_approved: boolean;
  vocabularies?: {
    word: string;
    meaning: string;
    pos?: string;
  };
  stage?: {
    title: string;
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

  moderateQuestion(id: number, data: Partial<QuestionItem>): Observable<ApiResponse<QuestionItem>> {
    return this.http.put<ApiResponse<QuestionItem>>(`${this.questionsApi}/${id}/moderate`, data);
  }

  deleteQuestion(id: number): Observable<ApiResponse<{ message?: string }>> {
    return this.http.delete<ApiResponse<{ message?: string }>>(`${this.questionsApi}/${id}`);
  }
}
