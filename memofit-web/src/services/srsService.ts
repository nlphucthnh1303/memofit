import { apiClient } from './apiClient';

export interface SrsDueItem {
  id: number;
  user_id: number;
  vocabulary_id: number;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  next_review_date: string;
  status: string;
  vocabularies: {
    id: number;
    word: string;
    pos?: string;
    ipa?: string;
    meaning: string;
    image_url?: string | null;
    audio_url?: string | null;
    example_sentence?: string;
    example_meaning?: string;
  };
}

export interface DueReviewsResponse {
  items: SrsDueItem[];
  maxIntervalDays?: number;
}

const PASSING_QUALITY = 2;
const HARD_QUALITY = 2;
const FIRST_INTERVAL_DAYS = 1;
const SECOND_INTERVAL_DAYS = 6;
const INITIAL_EASE_FACTOR = 2.5;

export function calculateSm2Interval(
  repetitions: number,
  intervalDays: number,
  easeFactor: number,
  q: number,
  maxIntervalDays?: number
): number {
  const previousRepetitions = repetitions || 0;
  const previousInterval = intervalDays || 0;
  const previousEase = easeFactor || INITIAL_EASE_FACTOR;

  let calculatedInterval = FIRST_INTERVAL_DAYS;

  if (q >= PASSING_QUALITY) {
    if (q === HARD_QUALITY) {
      if (previousRepetitions === 0) {
        calculatedInterval = FIRST_INTERVAL_DAYS;
      } else if (previousRepetitions === 1) {
        calculatedInterval = 3;
      } else {
        calculatedInterval = Math.max(previousInterval + 1, Math.round(previousInterval * Math.max(1.2, previousEase * 0.8)));
      }
    } else if (previousRepetitions === 0) {
      calculatedInterval = FIRST_INTERVAL_DAYS;
    } else if (previousRepetitions === 1) {
      calculatedInterval = SECOND_INTERVAL_DAYS;
    } else {
      calculatedInterval = Math.round(previousInterval * previousEase);
    }
  }

  if (typeof maxIntervalDays === 'number' && maxIntervalDays > 0) {
    return Math.min(calculatedInterval, maxIntervalDays);
  }

  return calculatedInterval;
}

export const srsService = {
  getDueReviews: async (): Promise<DueReviewsResponse> => {
    const res: any = await apiClient.get('/user-vocabulary-progress/due');
    const items = Array.isArray(res?.data) ? res.data : [];
    const maxIntervalDays = res?.meta?.maxIntervalDays;
    return {
      items,
      maxIntervalDays: typeof maxIntervalDays === 'number' ? maxIntervalDays : undefined
    };
  },

  recordReview: async (vocabularyId: number, rating: number): Promise<any> => {
    const res: any = await apiClient.post('/user-vocabulary-progress/review', {
      vocabulary_id: vocabularyId,
      rating
    });
    return res.data;
  }
};
