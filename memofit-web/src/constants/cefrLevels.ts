import cefrLevels from '../content/cefrLevels.json';

export interface CefrLevel {
  code: string;
  descriptor: string;
  stage: string;
}

export const CEFR_LEVELS: CefrLevel[] = cefrLevels;

export const findCefrLevel = (code: string): CefrLevel | undefined =>
  CEFR_LEVELS.find((level) => level.code === code.toUpperCase());
