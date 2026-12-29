import { apiClient } from './apiClient';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface LearnerDashboardData {
  goal: {
    targetBand: string;
    dailyTargetMinutes: number;
    dailyWordsTarget: number;
    skillTrack: 'TWO_SKILLS' | 'FOUR_SKILLS';
  };
  accessContext: {
    isPro: boolean;
    planCode: string;
    enabledMenus: string[];
  };
  summary: {
    currentStreak: number;
    longestStreak: number;
    totalActiveDays: number;
    totalStudyMinutes: number;
    todayWords: number;
    todayMinutes: number;
    totalPracticeAttempts: number;
    totalCorrectAttempts: number;
    overallAccuracy: number;
    dueSrsCount: number;
    vocabTotal: number;
    savedNotebookCount: number;
    avgSpeakingScore: number | null;
    speakingCount: number;
    avgWritingScore: number | null;
    writingCount: number;
  };
  vocabStats: {
    total: number;
    tracked: number;
    mastered: number;
    learning: number;
    warning: number;
    unseen: number;
    dueReview: number;
    recentWords: Array<{
      id: number;
      word: string;
      pos: string | null;
      meaning: string;
      status: string;
      repetitions: number;
      intervalDays: number;
      lastReviewedAt: string | null;
      nextReviewDate: string | null;
    }>;
  };
  weeklyActivity: Array<{
    dateKey: string;
    label: string;
    wordsLearned: number;
    studyMinutes: number;
    attempts: number;
    correctAttempts: number;
  }>;
  heatmapDays: Array<{
    date: string;
    wordsLearned: number;
    studyMinutes: number;
    attempts: number;
    level: number;
  }>;
  recentActivities: Array<{
    id: string;
    type: string;
    menuKey: string;
    title: string;
    subtitle: string;
    occurredAt: string;
  }>;
  skillProgress: Array<{
    skill: string;
    label: string;
    menuKey: string;
    attempted: number;
    total: number;
    completionRate: number;
    accuracyRate?: number | null;
    aiAvgScore?: number | null;
  }>;
  dailyMix: Array<{
    id: string;
    menuKey: string;
    title: string;
    reason: string;
    priority: string;
  }>;
  weaknessMap: Array<{
    skill: string;
    toeicPart: string | null;
    errorCount: number;
    topPattern: string;
  }>;
}

export interface AccessContext {
  isPro: boolean;
  planCode?: string;
  enabledMenus?: string[];
  aiDailyLimit?: number | null;
  aiCreditsUsedToday?: number;
  aiCreditsRemaining: number | null;
  dailyLimit: number | null;
  role: string;
}

export interface GrammarNote {
  title: string;
  formula: string;
  explanation: string;
  examples: string[];
}

export interface FoundationVocab {
  id: number;
  collection_id?: number | null;
  lesson_id?: number | null;
  word: string;
  pos?: string | null;
  ipa?: string | null;
  meaning: string;
  image_url?: string | null;
  audio_url?: string | null;
  example_sentence?: string | null;
  example_meaning?: string | null;
  collocations?: { pair: string; meaning: string }[] | null;
  progress?: {
    status?: string;
    repetitions?: number;
    interval_days?: number;
    ease_factor?: number;
    next_review_date?: string | null;
  } | null;
}

export interface FoundationLesson {
  id: number;
  unit_id: number;
  lesson_number: number;
  title: string;
  topic_summary?: string | null;
  image_url?: string | null;
  access_tier: string;
  order_index: number;
  isLocked: boolean;
  totalVocabularies: number;
  learnedCount?: number;
  masteredCount: number;
  vocabularies: FoundationVocab[];
}

export interface FoundationUnit {
  id: number;
  collection_id?: number | null;
  unit_number: number;
  title: string;
  description?: string | null;
  cefr_level?: string | null;
  access_tier: string;
  image_url?: string | null;
  order_index: number;
  isLocked: boolean;
  totalLessons: number;
  totalVocabularies: number;
  learnedCount?: number;
  masteredCount: number;
  grammar_notes: GrammarNote[];
  exercises: ToeicExercise[];
  lessons: FoundationLesson[];
}

export interface ToeicExercise {
  id: number;
  skill?: string | null;
  toeic_part?: string | null;
  cefr_level?: string | null;
  grammar_point?: string | null;
  vocabulary_tags?: string[] | null;
  audio_url?: string | null;
  image_url?: string | null;
  transcript?: string | null;
  metadata?: {
    pairs?: { left: string; right: string }[];
    tokens?: string[];
    translation?: string;
    sentence?: string;
    errorTarget?: string;
    correction?: string;
    templateSentence?: string;
    answers?: string[];
  } | null;
  access_tier?: string;
  isLocked?: boolean;
  isAttempted?: boolean;
  lastIsCorrect?: boolean | null;
  question_type: string;
  question_text: string;
  options?: string[] | null;
  passage?: {
    id: number;
    title: string;
    content: string;
    level?: string | null;
    audio_url?: string | null;
    passage_type?: string | null;
    sections?: { label?: string; title?: string; content: string }[] | null;
  } | null;
  collection?: {
    id: number;
    title: string;
    cefr_level?: string | null;
  } | null;
  exam?: {
    id: number;
    title: string;
    exam_type: string;
    access_tier: string;
  } | null;
}

export interface FoundationTopic {
  id: number;
  title: string;
  description?: string | null;
  cefr_level?: string | null;
  access_tier: string;
  isLocked: boolean;
  totalVocabularies: number;
  learnedCount?: number;
  masteredCount: number;
  grammar_notes: GrammarNote[];
  vocabularies: FoundationVocab[];
  exercises: ToeicExercise[];
}

export interface PracticeSubmitResult {
  questionId: number;
  questionType: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation?: string | null;
  transcript?: string | null;
  passageContent?: string | null;
}

export interface SpeakingPrompt {
  id: number;
  collection_id?: number | null;
  toeic_part: string;
  title: string;
  level: string;
  access_tier: string;
  isLocked: boolean;
  prep_seconds: number;
  speak_seconds: number;
  target_keywords: string[];
  prompt_text: string;
  context_text?: string | null;
  image_url?: string | null;
  audio_url?: string | null;
  sample_answer?: string | null;
  submission_count?: number;
  best_score?: number | null;
}

export interface SpeakingSubmission {
  id: number;
  prompt_id?: number | null;
  transcript: string;
  duration_seconds: number;
  target_keywords?: string[];
  used_keywords?: string[];
  score?: number | null;
  fluency_score?: number | null;
  pronunciation_score?: number | null;
  grammar_score?: number | null;
  vocabulary_score?: number | null;
  ai_feedback?: {
    summary: string;
    strengths: string[];
    improvements: { spoken: string; better: string; reason: string }[];
  } | null;
  suggested_response?: string | null;
  created_at?: string;
  prompt?: {
    id: number;
    title: string;
    toeic_part: string;
    level: string;
  } | null;
}

export interface AdaptiveOverview {
  unresolvedErrorCount: number;
  dueSrsCount: number;
  errorLogs: {
    id: number;
    skill: string;
    toeic_part?: string | null;
    error_category: string;
    error_pattern: string;
    occurrence_count: number;
    last_occurred_at: string;
    vocabulary?: { id: number; word: string; meaning: string } | null;
  }[];
  weakVocabularies: {
    progressId: number;
    status: string;
    easeFactor: number;
    vocabulary: {
      id: number;
      word: string;
      pos?: string;
      ipa?: string;
      meaning: string;
      example_sentence?: string;
    };
  }[];
  dailyMix: {
    tab: 'foundation' | 'listening' | 'reading' | 'speaking' | 'writing';
    label: string;
    title: string;
    subtitle: string;
    targetId: number;
    accessTier: string;
  }[];
}

export interface AdaptiveGeneratedQuestion {
  skill: string;
  toeic_part: string;
  grammar_point: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

export interface CefrLevelMeta {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  title: string;
  description?: string | null;
}

export const toeicService = {
  getAccessContext: async (): Promise<AccessContext> => {
    const res = await apiClient.get<unknown, ApiResponse<AccessContext>>('/toeic/access-context');
    return res.data;
  },

  getFoundation: async (): Promise<{
    accessContext: AccessContext;
    cefrLevels?: CefrLevelMeta[];
    units: FoundationUnit[];
    topics: FoundationTopic[];
  }> => {
    const res = await apiClient.get<
      unknown,
      ApiResponse<{
        accessContext: AccessContext;
        cefrLevels?: CefrLevelMeta[];
        units: FoundationUnit[];
        topics: FoundationTopic[];
      }>
    >('/toeic/foundation');
    return res.data;
  },

  getFoundationLesson: async (lessonId: number): Promise<FoundationLesson> => {
    const res = await apiClient.get<unknown, ApiResponse<FoundationLesson>>(`/toeic/foundation/lessons/${lessonId}`);
    return res.data;
  },

  getPractice: async (params: {
    skill: 'FOUNDATION' | 'LISTENING' | 'READING' | 'SPEAKING' | 'WRITING';
    part?: string;
    collectionId?: number;
    cefrLevel?: string;
  }): Promise<{ accessContext: AccessContext; items: ToeicExercise[] }> => {
    const res = await apiClient.get<unknown, ApiResponse<{ accessContext: AccessContext; items: ToeicExercise[] }>>(
      '/toeic/practice',
      { params }
    );
    return res.data;
  },

  submitPractice: async (
    questionId: number,
    payload: { answer: string | unknown[] | Record<string, unknown>; responseTimeMs?: number; studyTimeSeconds?: number }
  ): Promise<PracticeSubmitResult> => {
    const res = await apiClient.post<unknown, ApiResponse<PracticeSubmitResult>>(
      `/toeic/practice/${questionId}/submit`,
      payload
    );
    return res.data;
  },

  getSpeakingPrompts: async (params?: { part?: string; level?: string }): Promise<{ accessContext: AccessContext; items: SpeakingPrompt[] }> => {
    const res = await apiClient.get<unknown, ApiResponse<{ accessContext: AccessContext; items: SpeakingPrompt[] }>>(
      '/toeic/speaking-prompts',
      { params }
    );
    return res.data;
  },

  submitSpeaking: async (payload: {
    promptId?: number | null;
    transcript: string;
    durationSeconds?: number;
    targetKeywords?: string[];
  }): Promise<{ submission: SpeakingSubmission; aiCreditsRemaining: number | null }> => {
    const res = await apiClient.post<
      unknown,
      ApiResponse<{ submission: SpeakingSubmission; aiCreditsRemaining: number | null }>
    >('/toeic/speaking-submissions', payload);
    return res.data;
  },

  getSpeakingSubmissions: async (): Promise<SpeakingSubmission[]> => {
    const res = await apiClient.get<unknown, ApiResponse<SpeakingSubmission[]>>('/toeic/speaking-submissions');
    return res.data || [];
  },

  getAdaptiveOverview: async (): Promise<AdaptiveOverview> => {
    const res = await apiClient.get<unknown, ApiResponse<AdaptiveOverview>>('/toeic/adaptive/overview');
    return res.data;
  },

  generateAdaptiveDrill: async (count = 4): Promise<{
    items: AdaptiveGeneratedQuestion[];
    targetedErrors: { skill: string; toeicPart?: string | null; errorPattern: string }[];
    targetedVocabularies: string[];
    aiCreditsRemaining: number | null;
  }> => {
    const res = await apiClient.post<
      unknown,
      ApiResponse<{
        items: AdaptiveGeneratedQuestion[];
        targetedErrors: { skill: string; toeicPart?: string | null; errorPattern: string }[];
        targetedVocabularies: string[];
        aiCreditsRemaining: number | null;
      }>
    >('/toeic/adaptive/generate-drill', { count });
    return res.data;
  },

  getDashboard: async (): Promise<LearnerDashboardData> => {
    const res = await apiClient.get<unknown, ApiResponse<LearnerDashboardData>>('/toeic/dashboard');
    return res.data;
  },

  resolveErrorLog: async (logId: number): Promise<void> => {
    await apiClient.patch(`/toeic/adaptive/errors/${logId}/resolve`);
  }
};
