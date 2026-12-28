import { type FoundationVocab } from '../../services/toeicService';

export interface VocabStatusMeta {
  label: string;
  variant: 'neutral' | 'accent' | 'brand' | 'success' | 'danger';
}

export const getVocabStatusMeta = (
  progress?: FoundationVocab['progress']
): VocabStatusMeta => {
  const status = progress?.status;
  if (!status) {
    return { label: 'Chưa học', variant: 'neutral' };
  }
  if (status === 'mastered') {
    return { label: 'Đã thuộc', variant: 'success' };
  }
  if (status === 'warning') {
    return { label: 'Cần ôn lại', variant: 'danger' };
  }
  if (status === 'learning') {
    return (progress?.repetitions || 0) >= 2
      ? { label: 'Đang nhớ tốt', variant: 'brand' }
      : { label: 'Đang học', variant: 'accent' };
  }
  return { label: 'Đang học', variant: 'accent' };
};
