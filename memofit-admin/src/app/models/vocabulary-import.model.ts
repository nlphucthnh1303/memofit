export interface VocabularyImportRow {
  row: number;
  data: {
    word: string;
    pos?: string | null;
    ipa?: string | null;
    meaning: string;
    example_sentence?: string | null;
    example_meaning?: string | null;
  };
  isValid: boolean;
  errors: string[];
}
