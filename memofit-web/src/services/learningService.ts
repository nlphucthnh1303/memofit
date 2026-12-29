import { apiClient } from './apiClient';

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
