export interface CefrLevel {
  code: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  descriptor: string;
  stage: string;
}

export const CEFR_LEVELS: CefrLevel[] = [
  { code: 'A1', descriptor: 'Bắt đầu làm quen', stage: 'Sơ cấp' },
  { code: 'A2', descriptor: 'Giao tiếp cơ bản', stage: 'Sơ cấp' },
  { code: 'B1', descriptor: 'Độc lập', stage: 'Trung cấp' },
  { code: 'B2', descriptor: 'Độc lập vững vàng', stage: 'Trung cấp' },
  { code: 'C1', descriptor: 'Thành thạo', stage: 'Cao cấp' },
  { code: 'C2', descriptor: 'Gần như bản ngữ', stage: 'Cao cấp' }
];

export const findCefrLevel = (code: string): CefrLevel | undefined =>
  CEFR_LEVELS.find((level) => level.code === code.toUpperCase());
