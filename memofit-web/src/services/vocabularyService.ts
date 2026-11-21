import { apiClient } from './apiClient';

export interface Vocabulary {
  id: number;
  collection_id?: number | null;
  word: string;
  pos?: string | null;
  ipa?: string | null;
  meaning: string;
  example_sentence?: string | null;
  example_meaning?: string | null;
}

export interface SavedVocabulary {
  id: number;
  user_id: number;
  vocabulary_id: number;
  personal_note?: string | null;
  created_at: string;
  vocabulary: Vocabulary;
}

export const vocabularyService = {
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
