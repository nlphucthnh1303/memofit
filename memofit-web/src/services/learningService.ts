import { apiClient } from './apiClient';

export interface StageSessionData {
  stage: {
    id: number;
    title: string;
    order_index: number;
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
    questionText: string,
    userAnswer: string,
    correctAnswer: string
  ): Promise<any> => {
    const res: any = await apiClient.post('/ai/analyze-error', {
      questionText,
      userAnswer,
      correctAnswer
    });
    return res.data;
  }
};
