import { type ExamDetail, type ExamPassage, type ExamQuestion } from '../../services/examService';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { formatPartLabel } from '../../lib/toeicLabels';

export const EXAM_OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const EXAM_PLAYBACK_RATES = [0.8, 1, 1.2];

export const EXAM_CATEGORY_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'FULL_MOCK', label: 'Thi thử tổng hợp' },
  { id: 'PART_1', label: 'Part 1' },
  { id: 'PART_2', label: 'Part 2' },
  { id: 'PART_3', label: 'Part 3' },
  { id: 'PART_4', label: 'Part 4' },
  { id: 'PART_5', label: 'Part 5' },
  { id: 'PART_6', label: 'Part 6' },
  { id: 'PART_7', label: 'Part 7' }
] as const;

export interface NormalizedExamEntry {
  question: ExamQuestion;
  displayNumber: number;
  partKey: string;
  partLabel: string;
}

export interface ExamDisplayUnit {
  key: string;
  title: string;
  partKey: string;
  partLabel: string;
  passage: ExamPassage | null;
  audioUrl: string | null;
  imageUrl: string | null;
  entries: NormalizedExamEntry[];
}

export interface ExamDraftState {
  answers: Record<number, string>;
  flaggedIds: number[];
  remainingSeconds: number;
  savedAt: number;
}

export const buildOrderedExamEntries = (exam: ExamDetail): NormalizedExamEntry[] => {
  const ordered = [...(exam.exam_questions || [])].sort((a, b) => {
    const orderDiff = (a.order_index || 0) - (b.order_index || 0);
    return orderDiff !== 0 ? orderDiff : a.id - b.id;
  });

  return ordered.map((eq, index) => {
    const partKey = eq.questions.toeic_part || exam.toeic_part || 'GENERAL';
    return {
      question: eq.questions,
      displayNumber: index + 1,
      partKey,
      partLabel: formatPartLabel(partKey) || (exam.exam_type === 'FULL_MOCK' ? 'TOEIC' : 'Bài thi')
    };
  });
};

export const groupExamEntriesIntoUnits = (entries: NormalizedExamEntry[]): ExamDisplayUnit[] => {
  const units: ExamDisplayUnit[] = [];
  let index = 0;

  while (index < entries.length) {
    const first = entries[index];
    const q = first.question;

    if (q.passage?.id) {
      const passageId = q.passage.id;
      const batch: NormalizedExamEntry[] = [first];
      let nextIdx = index + 1;
      while (nextIdx < entries.length && entries[nextIdx].question.passage?.id === passageId) {
        batch.push(entries[nextIdx]);
        nextIdx += 1;
      }

      const startNum = batch[0].displayNumber;
      const endNum = batch[batch.length - 1].displayNumber;
      const imageEntry = batch.find((e) => Boolean(e.question.image_url));
      const audioEntry = batch.find((e) => Boolean(e.question.audio_url));

      units.push({
        key: `passage-${passageId}-${startNum}`,
        title:
          batch.length > 1
            ? `${first.partLabel ? `${first.partLabel} · ` : ''}Câu ${startNum}–${endNum}`
            : `${first.partLabel ? `${first.partLabel} · ` : ''}Câu ${startNum}`,
        partKey: first.partKey,
        partLabel: first.partLabel,
        passage: q.passage,
        audioUrl: resolveAssetUrl(q.passage.audio_url || audioEntry?.question.audio_url),
        imageUrl: resolveAssetUrl(imageEntry?.question.image_url),
        entries: batch
      });

      index = nextIdx;
      continue;
    }

    const isConversationPart = first.partKey === 'PART_3' || first.partKey === 'PART_4';
    if (isConversationPart) {
      const batch: NormalizedExamEntry[] = [first];
      let nextIdx = index + 1;
      while (
        nextIdx < entries.length &&
        batch.length < 3 &&
        !entries[nextIdx].question.passage?.id &&
        entries[nextIdx].partKey === first.partKey &&
        entries[nextIdx].question.audio_url === q.audio_url
      ) {
        batch.push(entries[nextIdx]);
        nextIdx += 1;
      }

      const startNum = batch[0].displayNumber;
      const endNum = batch[batch.length - 1].displayNumber;
      const imageEntry = batch.find((e) => Boolean(e.question.image_url));

      units.push({
        key: `listening-group-${first.question.id}`,
        title:
          batch.length > 1
            ? `${first.partLabel} · Câu ${startNum}–${endNum}`
            : `${first.partLabel} · Câu ${startNum}`,
        partKey: first.partKey,
        partLabel: first.partLabel,
        passage: null,
        audioUrl: resolveAssetUrl(q.audio_url),
        imageUrl: resolveAssetUrl(imageEntry?.question.image_url),
        entries: batch
      });

      index = nextIdx;
      continue;
    }

    units.push({
      key: `question-${q.id}`,
      title: `${first.partLabel ? `${first.partLabel} · ` : ''}Câu ${first.displayNumber}`,
      partKey: first.partKey,
      partLabel: first.partLabel,
      passage: null,
      audioUrl: resolveAssetUrl(q.audio_url),
      imageUrl: resolveAssetUrl(q.image_url),
      entries: [first]
    });
    index += 1;
  }

  return units;
};

export const formatExamClock = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const formatDurationSpent = (seconds?: number | null): string => {
  if (seconds === undefined || seconds === null || seconds < 0) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} giây`;
  return secs > 0 ? `${mins} phút ${secs} giây` : `${mins} phút`;
};

const buildDraftStorageKey = (userId: number | string | undefined, examId: number) =>
  `memofit-exam-draft-${userId || 'guest'}-${examId}`;

export const saveExamDraft = (
  userId: number | string | undefined,
  examId: number,
  draft: ExamDraftState
): void => {
  try {
    localStorage.setItem(buildDraftStorageKey(userId, examId), JSON.stringify(draft));
  } catch {
    return;
  }
};

export const loadExamDraft = (
  userId: number | string | undefined,
  examId: number
): ExamDraftState | null => {
  try {
    const raw = localStorage.getItem(buildDraftStorageKey(userId, examId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamDraftState;
    if (!parsed || typeof parsed !== 'object' || !parsed.answers) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const clearExamDraft = (userId: number | string | undefined, examId: number): void => {
  try {
    localStorage.removeItem(buildDraftStorageKey(userId, examId));
  } catch {
    return;
  }
};
