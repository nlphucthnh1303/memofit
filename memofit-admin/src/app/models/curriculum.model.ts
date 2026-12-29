export interface ReadingPassage {
  id: number;
  title: string;
  content: string;
  level?: string;
  audio_url?: string | null;
  passage_type?: 'SINGLE' | 'DOUBLE' | 'TRIPLE';
  sections?: { label?: string; title?: string; content: string }[] | null;
  is_ai_generated?: boolean;
  is_approved?: boolean;
  question_count?: number;
  created_at?: string;
}

export interface PathStage {
  id: number;
  path_id: number;
  topic_id?: number | null;
  passage_id?: number | null;
  collection_id?: number | null;
  video_id?: number | null;
  exam_id?: number | null;
  skill?: string | null;
  toeic_part?: string | null;
  access_tier?: string | null;
  title: string;
  order_index: number;
  reading_passage?: ReadingPassage | null;
}

export interface PathTopic {
  id: number;
  path_id: number;
  title: string;
  description?: string | null;
  order_index: number;
  stages?: PathStage[];
}

export interface LearningPath {
  id: number;
  title: string;
  target_band: string;
  description?: string;
  order_index: number;
  topics?: PathTopic[];
  stages?: PathStage[];
}
