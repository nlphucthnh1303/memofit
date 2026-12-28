import { apiClient } from './apiClient';

export interface Vocabulary {
  id: number;
  collection_id?: number | null;
  word: string;
  pos?: string | null;
  ipa?: string | null;
  meaning: string;
  audio_url?: string | null;
  example_sentence?: string | null;
  example_meaning?: string | null;
}

export interface VocabularyProgressSnapshot {
  id: number;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  status: string;
  next_review_date?: string | null;
}

export interface VocabularyWithProgress extends Vocabulary {
  user_vocabulary_progress?: VocabularyProgressSnapshot[];
}

export interface VocabularyCollection {
  id: number;
  user_id?: number | null;
  title: string;
  description?: string | null;
  is_system: boolean;
  is_public: boolean;
  vocabulary_count?: number;
}

export interface SavedVocabulary {
  id: number;
  user_id: number;
  vocabulary_id: number;
  personal_note?: string | null;
  created_at: string;
  vocabulary: Vocabulary;
}

export interface PersonalSavePayload {
  word: string;
  meaning: string;
  pos?: string;
  ipa?: string;
  exampleSentence?: string;
  personalNote?: string;
}

export const vocabularyService = {
  getCollections: async (search?: string): Promise<VocabularyCollection[]> => {
    const res: any = await apiClient.get('/collections', {
      params: search ? { search, limit: 50 } : { limit: 50 }
    });
    return res.data || [];
  },

  getCollectionVocabulariesDetail: async (collectionId: number): Promise<VocabularyWithProgress[]> => {
    const res: any = await apiClient.get(`/vocabularies/detail/collection/${collectionId}`, {
      params: { limit: 100 }
    });
    return res.data || [];
  },

  getSavedVocabularies: async (): Promise<SavedVocabulary[]> => {
    const res: any = await apiClient.get('/vocabularies/saved');
    return res.data || [];
  },

  saveVocabulary: async (vocabularyId: number, personalNote?: string): Promise<SavedVocabulary> => {
    const res: any = await apiClient.post('/vocabularies/saved', {
      vocabularyId,
      personalNote
    });
    return res.data;
  },

  personalSaveVocabulary: async (payload: PersonalSavePayload): Promise<SavedVocabulary> => {
    const res: any = await apiClient.post('/vocabularies/personal-save', payload);
    return res.data;
  },

  removeSavedVocabulary: async (vocabId: number): Promise<void> => {
    await apiClient.delete(`/vocabularies/saved/${vocabId}`);
  },

  updateSavedVocabularyNote: async (vocabId: number, personalNote: string): Promise<SavedVocabulary> => {
    const res: any = await apiClient.put(`/vocabularies/saved/${vocabId}`, {
      personalNote
    });
    return res.data;
  }
};
