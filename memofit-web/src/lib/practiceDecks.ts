import { toeicService, type PracticeSubmitResult, type ToeicExercise } from '../services/toeicService';
import { resolveAssetUrl } from './assetUrl';
import { formatPartLabel } from './toeicLabels';

export interface PracticeDeck {
  id: string;
  title: string;
  cefrLevel: string | null;
  accessTier: string;
  isLocked: boolean;
  hasImage: boolean;
  hasAudio: boolean;
  items: ToeicExercise[];
  unlockedCount: number;
  attemptedCount: number;
  correctCount: number;
  isCompleted: boolean;
}

const STANDALONE_CHUNK_SIZE = 10;

export const groupPracticeDecks = (exercises: ToeicExercise[], partFilter: string): PracticeDeck[] => {
  const partLabel = formatPartLabel(partFilter);
  const deckMap = new Map<string, PracticeDeck>();
  const decks: PracticeDeck[] = [];
  const standaloneItems: ToeicExercise[] = [];

  for (const item of exercises) {
    let key: string | null = null;
    let title = '';

    if (item.exam?.id) {
      key = `exam-${item.exam.id}`;
      title = item.exam.title;
    } else if (item.collection?.id) {
      key = `collection-${item.collection.id}`;
      title = item.collection.title;
    } else if (item.passage?.id) {
      key = `passage-${item.passage.id}`;
      title = item.passage.title || `${partLabel} · Đoạn văn #${item.passage.id}`;
    } else if (item.audio_url) {
      key = `audio-${item.audio_url}`;
    } else {
      standaloneItems.push(item);
      continue;
    }

    let deck = deckMap.get(key);
    if (!deck) {
      deck = {
        id: key,
        title,
        cefrLevel: item.cefr_level || item.passage?.level || item.collection?.cefr_level || null,
        accessTier: String(item.exam?.access_tier || item.access_tier || 'FREE').toUpperCase(),
        isLocked: Boolean(item.isLocked),
        hasImage: Boolean(resolveAssetUrl(item.image_url)),
        hasAudio: Boolean(resolveAssetUrl(item.audio_url) || resolveAssetUrl(item.passage?.audio_url)),
        items: [],
        unlockedCount: 0,
        attemptedCount: 0,
        correctCount: 0,
        isCompleted: false
      };
      deckMap.set(key, deck);
      decks.push(deck);
    }

    deck.items.push(item);
    if (!item.isLocked) deck.isLocked = false;
    if (String(item.access_tier || '').toUpperCase() === 'PRO') deck.accessTier = 'PRO';
    if (resolveAssetUrl(item.image_url)) deck.hasImage = true;
    if (resolveAssetUrl(item.audio_url) || resolveAssetUrl(item.passage?.audio_url)) deck.hasAudio = true;
  }

  for (let i = 0; i < standaloneItems.length; i += STANDALONE_CHUNK_SIZE) {
    const chunk = standaloneItems.slice(i, i + STANDALONE_CHUNK_SIZE);
    const chunkIndex = Math.floor(i / STANDALONE_CHUNK_SIZE) + 1;
    const first = chunk[0];
    decks.push({
      id: `set-${partFilter}-${chunkIndex}`,
      title: `${partLabel} · Bộ đề ${decks.length + 1}`,
      cefrLevel: first?.cefr_level || null,
      accessTier: chunk.some((q) => String(q.access_tier || '').toUpperCase() === 'PRO') ? 'PRO' : 'FREE',
      isLocked: chunk.every((q) => q.isLocked),
      hasImage: chunk.some((q) => Boolean(resolveAssetUrl(q.image_url))),
      hasAudio: chunk.some((q) => Boolean(resolveAssetUrl(q.audio_url))),
      items: chunk,
      unlockedCount: 0,
      attemptedCount: 0,
      correctCount: 0,
      isCompleted: false
    });
  }

  let autoNumber = 1;
  for (const deck of decks) {
    if (!deck.title) {
      deck.title = `${partLabel} · Bộ đề ${autoNumber}`;
    }
    const unlockedItems = deck.items.filter((q) => !q.isLocked);
    deck.unlockedCount = unlockedItems.length;
    deck.attemptedCount = unlockedItems.filter((q) => Boolean(q.isAttempted)).length;
    deck.correctCount = unlockedItems.filter((q) => Boolean(q.lastIsCorrect)).length;
    deck.isCompleted = deck.unlockedCount > 0 && deck.attemptedCount >= deck.unlockedCount;
    autoNumber += 1;
  }

  return decks;
};

export const isOptionCorrectAnswer = (option: string, correctAnswer?: string | null): boolean => {
  if (!correctAnswer) return false;
  return option.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
};

export const submitDeckBatch = async (
  items: ToeicExercise[],
  getAnswer: (item: ToeicExercise) => string | string[],
  studyTimeSeconds: number
): Promise<Record<number, PracticeSubmitResult>> => {
  const unlockedItems = items.filter((item) => !item.isLocked);
  const results: Record<number, PracticeSubmitResult> = {};

  for (const item of unlockedItems) {
    results[item.id] = await toeicService.submitPractice(item.id, {
      answer: getAnswer(item),
      studyTimeSeconds
    });
  }

  return results;
};
