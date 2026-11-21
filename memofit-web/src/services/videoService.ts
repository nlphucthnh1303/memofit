import { apiClient } from './apiClient';

export interface VideoSubtitle {
  id?: number;
  video_id?: number;
  start_time: number;
  end_time: number;
  text_en: string;
  text_vi?: string;
}

export interface InteractiveVideo {
  id: number;
  title: string;
  video_url: string;
  duration_s?: number;
  level?: string;
  category?: string;
  created_at?: string;
  subtitles?: VideoSubtitle[];
  _count?: { subtitles: number };
}

export const videoService = {
  getVideos: async (params?: any): Promise<InteractiveVideo[]> => {
    const res: any = await apiClient.get('/media/videos', { params });
    return res.data || [];
  },

  getVideo: async (id: number | string): Promise<InteractiveVideo> => {
    const res: any = await apiClient.get(`/media/videos/${id}`);
    return res.data;
  }
};
