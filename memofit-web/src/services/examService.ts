import { apiClient } from './apiClient';
import { type TierCounts, type TierFilter } from '../components/toeic/DeckFilterAndPagination';

export interface ExamPassageSection {
  label?: string;
  title?: string;
  content: string;
}

export interface ExamPassage {
  id: number;
  title: string;
  content: string;
  level?: string | null;
  audio_url?: string | null;
  passage_type?: string | null;
  sections?: ExamPassageSection[] | null;
}

export interface ExamQuestion {
  id: number;
  skill?: string | null;
  toeic_part?: string | null;
  question_type: string;
  question_text: string;
  options?: string[];
  audio_url?: string | null;
  image_url?: string | null;
  metadata?: Record<string, unknown> | null;
  passage?: ExamPassage | null;
  vocabularies?: {
    word: string;
    meaning: string;
  };
}

export interface ExamAttemptSummary {
  session_id: number;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  cefr_level: string;
  estimated_toeic: number;
  ended_at?: string | null;
}

export interface ExamSummary {
  id: number;
  title: string;
  description?: string | null;
  exam_type?: string;
  skill?: string | null;
  toeic_part?: string | null;
  access_tier?: string;
  time_limit_minutes: number;
  total_questions: number;
  linked_questions_count?: number;
  latest_attempt?: ExamAttemptSummary | null;
}

export interface ExamDetail {
  id: number;
  title: string;
  description?: string | null;
  exam_type?: string;
  skill?: string | null;
  toeic_part?: string | null;
  access_tier?: string;
  time_limit_minutes: number;
  total_questions: number;
  exam_questions: Array<{
    id: number;
    order_index: number;
    questions: ExamQuestion;
  }>;
}

export interface ExamPartBreakdown {
  part: string;
  total: number;
  correct: number;
  percent: number;
}

export interface ExamReviewItem {
  question_id: number;
  order_index: number;
  toeic_part?: string | null;
  skill?: string | null;
  question_type: string;
  question_text: string;
  options?: string[];
  audio_url?: string | null;
  image_url?: string | null;
  metadata?: Record<string, unknown> | null;
  passage?: ExamPassage | null;
  user_answer: string;
  correct_answer?: string | null;
  is_correct: boolean;
  explanation?: string | null;
  transcript?: string | null;
}

export interface ExamResultData {
  exam_id: number;
  exam_title?: string;
  exam_type?: string;
  toeic_part?: string | null;
  score_percent: number;
  correct_count: number;
  answered_count?: number;
  total_questions: number;
  cefr_level: string;
  estimated_toeic?: number;
  time_spent_seconds?: number | null;
  ended_at?: string | null;
  session_id?: number | null;
  part_breakdown?: ExamPartBreakdown[];
  review_items?: ExamReviewItem[];
}

export interface ExamListParams {
  page?: number;
  limit?: number;
  search?: string;
  exam_type?: string;
  toeic_part?: string;
  access_tier?: Exclude<TierFilter, 'ALL'>;
  sort?: 'asc' | 'desc';
}

export interface ExamListResponse {
  items: ExamSummary[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    tier_counts?: TierCounts;
  };
}

export const examService = {
  getExams: async (params: ExamListParams = {}): Promise<ExamListResponse> => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
    );
    const res = (await apiClient.get('/exams', { params: cleanParams })) as unknown as {
      data?: ExamSummary[];
      meta?: ExamListResponse['meta'];
    };
    return {
      items: res.data || [],
      meta: res.meta || {
        page: params.page || 1,
        limit: params.limit || 12,
        total: (res.data || []).length,
        totalPages: 1
      }
    };
  },

  getExam: async (id: number | string): Promise<ExamDetail> => {
    const res = (await apiClient.get(`/exams/${id}`)) as unknown as { data: ExamDetail };
    return res.data;
  },

  submitExam: async (
    examId: number | string,
    answers: Array<{ question_id: number; user_answer: string }>,
    timeSpentSeconds?: number
  ): Promise<ExamResultData> => {
    const res = (await apiClient.post(`/exams/${examId}/submit`, {
      answers,
      ...(timeSpentSeconds !== undefined ? { time_spent_seconds: timeSpentSeconds } : {})
    })) as unknown as { data: ExamResultData };
    return res.data;
  },

  getExamSessionReview: async (examId: number | string, sessionId: number | string): Promise<ExamResultData> => {
    const res = (await apiClient.get(`/exams/${examId}/sessions/${sessionId}`)) as unknown as {
      data: ExamResultData;
    };
    return res.data;
  }
};
