export interface ReadingPassage {
  id: number;
  title: string;
  content: string;
  level?: string;
  audio_url?: string;
}

export interface PathStage {
  id: number;
  path_id: number;
  topic_id?: number;
  passage_id?: number;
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
