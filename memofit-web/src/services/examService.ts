import { apiClient } from './apiClient';

export interface ExamQuestion {
  id: number;
  question_type: string;
  question_text: string;
  correct_answer?: string;
  options?: string[];
  vocabularies?: {
    word: string;
    meaning: string;
  };
}

export interface ExamSummary {
  id: number;
  title: string;
  description?: string | null;
  time_limit_minutes: number;
  total_questions: number;
}

export interface ExamDetail {
  id: number;
  title: string;
  description?: string;
  time_limit_minutes: number;
  total_questions: number;
  exam_questions: Array<{
    id: number;
    order_index: number;
    questions: ExamQuestion;
  }>;
}

export interface ExamResultData {
  exam_id: number;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  cefr_level: string;
  session_id?: number | null;
}

export const examService = {
  getExams: async (): Promise<ExamSummary[]> => {
    const res = (await apiClient.get('/exams')) as unknown as { data?: ExamSummary[] };
    return res.data || [];
  },

  getExam: async (id: number | string): Promise<ExamDetail> => {
    const res = (await apiClient.get(`/exams/${id}`)) as unknown as { data: ExamDetail };
    return res.data;
  },

  submitExam: async (
    examId: number | string,
    answers: Array<{ question_id: number; user_answer: string }>
  ): Promise<ExamResultData> => {
    const res = (await apiClient.post(`/exams/${examId}/submit`, { answers })) as unknown as { data: ExamResultData };
    return res.data;
  }
};
