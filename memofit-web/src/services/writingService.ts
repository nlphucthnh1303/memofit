import { apiClient } from './apiClient';
import { type Vocabulary } from './vocabularyService';

export interface WritingPromptSummary {
  id: number;
  stage_id?: number | null;
  collection_id?: number | null;
  title?: string | null;
  level?: string | null;
  toeic_part?: string | null;
  image_url?: string | null;
  access_tier?: string;
  isLocked?: boolean;
  prompt_text: string;
  target_keywords: string[];
  outline_hints: string[];
  model_answer?: string | null;
  min_words: number;
  max_words: number;
  collection?: {
    id: number;
    title: string;
    description?: string | null;
  } | null;
  stage?: {
    id: number;
    title: string;
  } | null;
  submission_count?: number;
  best_score?: number | null;
}

export interface WritingPromptDetail extends WritingPromptSummary {
  vocabularies: Vocabulary[];
}

export interface WritingCorrection {
  original: string;
  corrected: string;
  reason: string;
  type: 'grammar' | 'vocabulary' | 'style';
}

export interface SuggestedVocabularyWord {
  word: string;
  pos?: string;
  ipa?: string;
  meaning: string;
  exampleSentence?: string;
}

export interface WritingAiFeedback {
  summary: string;
  strengths: string[];
  corrections: WritingCorrection[];
  suggestedWords: SuggestedVocabularyWord[];
}

export interface WritingSubmission {
  id: number;
  user_id: number;
  prompt_id?: number | null;
  title?: string | null;
  content: string;
  word_count: number;
  target_keywords?: string[];
  used_keywords?: string[];
  score?: number | null;
  grammar_score?: number | null;
  vocabulary_score?: number | null;
  coherence_score?: number | null;
  ai_feedback?: WritingAiFeedback | null;
  model_rewrite?: string | null;
  aiCreditsRemaining?: number | null;
  status: 'DRAFT' | 'EVALUATED';
  created_at?: string;
  updated_at?: string;
  prompt?: {
    id: number;
    title?: string | null;
    level?: string | null;
    toeic_part?: string | null;
    prompt_text: string;
    target_keywords?: string[];
    outline_hints?: string[];
    model_answer?: string | null;
    min_words?: number;
    max_words?: number;
  } | null;
}

export interface CreateWritingSubmissionPayload {
  promptId?: number | null;
  title?: string | null;
  content: string;
  targetKeywords?: string[];
  mode?: 'DRAFT' | 'EVALUATE';
  studyTimeSeconds?: number;
}

export interface EvaluateSubmissionPayload {
  title?: string | null;
  content?: string;
  targetKeywords?: string[];
  studyTimeSeconds?: number;
}

export const writingService = {
  getPrompts: async (params?: { level?: string; toeicPart?: string; collectionId?: number; stageId?: number }): Promise<WritingPromptSummary[]> => {
    const res: any = await apiClient.get('/writing-prompts', { params });
    return res.data || [];
  },

  getPrompt: async (promptId: number): Promise<WritingPromptDetail> => {
    const res: any = await apiClient.get(`/writing-prompts/${promptId}`);
    return res.data;
  },

  getSubmissions: async (params?: { page?: number; limit?: number; status?: string }): Promise<{ items: WritingSubmission[]; meta?: any }> => {
    const res: any = await apiClient.get('/writing-submissions', { params });
    return {
      items: res.data || [],
      meta: res.meta
    };
  },

  getSubmission: async (submissionId: number): Promise<WritingSubmission> => {
    const res: any = await apiClient.get(`/writing-submissions/${submissionId}`);
    return res.data;
  },

  createSubmission: async (payload: CreateWritingSubmissionPayload): Promise<WritingSubmission> => {
    const res: any = await apiClient.post('/writing-submissions', payload);
    return res.data;
  },

  evaluateSubmission: async (submissionId: number, payload: EvaluateSubmissionPayload = {}): Promise<WritingSubmission> => {
    const res: any = await apiClient.post(`/writing-submissions/${submissionId}/evaluate`, payload);
    return res.data;
  },

  deleteSubmission: async (submissionId: number): Promise<void> => {
    await apiClient.delete(`/writing-submissions/${submissionId}`);
  }
};
