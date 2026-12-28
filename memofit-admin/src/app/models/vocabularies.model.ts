export class Vocabularies {
    id: number | undefined;
    collection_id: number | undefined;
    lesson_id?: number | null;
    word: string | undefined;
    pos: string | undefined;
    ipa: string | undefined;
    meaning: string | undefined;
    image_url?: string | null;
    audio_url?: string | null;
    collocations?: string[] | null;
    example_sentence: string | undefined;
    example_meaning: string | undefined;
    created_at: Date | undefined;
    is_delete: string | undefined;

    constructor(init?: Partial<Vocabularies>) {
        if (init) {
            this.id = init.id;
            this.collection_id = init.collection_id;
            this.lesson_id = init.lesson_id;
            this.word = init.word;
            this.pos = init.pos;
            this.ipa = init.ipa;
            this.meaning = init.meaning;
            this.image_url = init.image_url;
            this.audio_url = init.audio_url;
            this.collocations = init.collocations;
            this.example_sentence = init.example_sentence;
            this.example_meaning = init.example_meaning;
            this.created_at = init.created_at ?? new Date();
            this.is_delete = init.is_delete ?? '0';
        }
    }
}
