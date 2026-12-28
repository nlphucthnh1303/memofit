const questionTypeLabels: Record<string, string> = {
  MULTIPLE_CHOICE: 'Trắc nghiệm',
  CLOZE_TEST: 'Điền từ',
  COLLOCATION_MATCHING: 'Ghép cụm từ',
  ERROR_CORRECTION: 'Sửa lỗi sai',
  GAP_FILL_AUDIO: 'Nghe và điền từ',
  LISTEN_SELECT: 'Nghe và chọn',
  PARAPHRASE: 'Diễn đạt lại',
  SENTENCE_BUILDING: 'Sắp xếp câu',
  SENTENCE_INSERTION: 'Chèn câu'
};

const skillLabels: Record<string, string> = {
  FOUNDATION: 'Nền tảng',
  LISTENING: 'Nghe',
  READING: 'Đọc',
  SPEAKING: 'Nói',
  WRITING: 'Viết'
};

const masteryLabels: Record<string, string> = {
  warning: 'Hay quên',
  learning: 'Đang học',
  mastered: 'Đã thuộc',
  new: 'Từ mới'
};

const partPattern = /(?:[A-Z]+_)?PART_(\d)/g;

export const formatPartLabel = (part?: string | null): string => {
  if (!part) return '';
  return part.replace(partPattern, 'Part $1');
};

export const formatQuestionType = (type?: string | null): string => {
  if (!type) return '';
  return questionTypeLabels[type] || type;
};

export const formatSkillLabel = (skill?: string | null): string => {
  if (!skill) return '';
  return skillLabels[skill.toUpperCase()] || skill;
};

export const formatSkillPart = (skill?: string | null, part?: string | null): string =>
  [formatSkillLabel(skill), formatPartLabel(part)].filter(Boolean).join(' · ');

export const formatMasteryStatus = (status?: string | null): string => {
  if (!status) return '';
  return masteryLabels[status.toLowerCase()] || status;
};

export const formatAccessTier = (tier?: string | null): string => (tier === 'PRO' ? 'PRO' : 'Miễn phí');
