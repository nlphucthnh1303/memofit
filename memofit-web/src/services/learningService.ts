import { apiClient } from './apiClient';

export interface StageSessionData {
  stage: {
    id: number;
    title: string;
    order_index: number;
    collection_id?: number | null;
  };
  reading_passage?: {
    id?: number;
    title: string;
    content: string;
    level?: string;
  } | null;
  vocabularies: Array<{
    id: number;
    word: string;
    pos?: string;
    ipa?: string;
    meaning: string;
    example_sentence?: string;
    example_meaning?: string;
  }>;
  questions: Array<{
    id: number;
    question_type: string;
    question_text: string;
    correct_answer: string;
    wrong_answers: string[];
    options: string[];
  }>;
  writing_prompt?: {
    id: number;
    title?: string | null;
    level?: string | null;
  } | null;
}

export interface AnalyzeErrorPayload {
  questionText: string;
  userAnswer: string;
  correctAnswer: string;
  passageContent?: string | null;
  mode?: 'SOCRATIC' | 'EXPLAIN';
  hintLevel?: number;
  questionId?: number | null;
}

export interface AnalyzeErrorFeedback {
  explanation: string;
  error_pattern?: string;
  suggestion?: string;
  evidence_clue?: string;
  revealAnswer?: boolean;
}

export const learningService = {
  startStageSession: async (stageId: string | number): Promise<StageSessionData> => {
    const res: any = await apiClient.post(`/curriculum/stages/${stageId}/session/start`);
    return res.data;
  },

  completeStageSession: async (stageId: string | number, score: number): Promise<any> => {
    const res: any = await apiClient.post(`/curriculum/stages/${stageId}/session/complete`, {
      score
    });
    return res.data;
  },

  analyzeError: async (
    questionTextOrPayload: string | AnalyzeErrorPayload,
    userAnswer?: string,
    correctAnswer?: string
  ): Promise<AnalyzeErrorFeedback> => {
    const payload =
      typeof questionTextOrPayload === 'string'
        ? {
            questionText: questionTextOrPayload,
            userAnswer: userAnswer || '',
            correctAnswer: correctAnswer || '',
            mode: 'SOCRATIC' as const,
            hintLevel: 1
          }
        : questionTextOrPayload;

    const res: any = await apiClient.post('/ai/analyze-error', payload);
    return res.data;
  }
};
