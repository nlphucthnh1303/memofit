import { apiClient } from './apiClient';

export interface StageWritingPromptSummary {
  id: number;
  title?: string | null;
  level?: string | null;
  target_keywords?: string[];
}

export interface Stage {
  id: number;
  path_id: number;
  topic_id?: number | null;
  passage_id?: number | null;
  collection_id?: number | null;
  video_id?: number | null;
  exam_id?: number | null;
  title: string;
  order_index: number;
  reading_passage?: {
    id: number;
    title: string;
    content: string;
    level?: string;
    audio_url?: string;
  } | null;
  writing_prompts?: StageWritingPromptSummary[];
  user_path_progress?: Array<{
    is_completed: boolean;
    score: number;
  }>;
}

export interface Topic {
  id: number;
  path_id: number;
  title: string;
  description?: string | null;
  order_index: number;
  stages: Stage[];
}

export interface LearningPath {
  id: number;
  title: string;
  target_band: string;
  description?: string | null;
  order_index: number;
  topics: Topic[];
  stages?: Stage[];
}

export const curriculumService = {
  getPaths: async (targetBand?: string): Promise<LearningPath[]> => {
    const res: any = await apiClient.get('/curriculum/paths', {
      params: targetBand ? { targetBand } : undefined
    });
    return res.data || [];
  },

  getPath: async (id: number): Promise<LearningPath> => {
    const res: any = await apiClient.get(`/curriculum/paths/${id}`);
    return res.data;
  },

  getStage: async (id: number): Promise<Stage> => {
    const res: any = await apiClient.get(`/curriculum/stages/${id}`);
    return res.data;
  }
};
