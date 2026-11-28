ALTER TABLE "writing_prompts" ADD COLUMN     "collection_id" INTEGER,
ADD COLUMN     "is_delete" BIT(1) NOT NULL DEFAULT '0',
ADD COLUMN     "level" VARCHAR(20) DEFAULT 'B1',
ADD COLUMN     "max_words" INTEGER NOT NULL DEFAULT 150,
ADD COLUMN     "min_words" INTEGER NOT NULL DEFAULT 60,
ADD COLUMN     "outline_hints" JSONB,
ADD COLUMN     "title" VARCHAR(255);

CREATE TABLE "writing_submissions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "prompt_id" INTEGER,
    "title" VARCHAR(255),
    "content" TEXT NOT NULL,
    "word_count" INTEGER NOT NULL DEFAULT 0,
    "target_keywords" JSONB,
    "used_keywords" JSONB,
    "score" INTEGER,
    "grammar_score" INTEGER,
    "vocabulary_score" INTEGER,
    "coherence_score" INTEGER,
    "ai_feedback" JSONB,
    "model_rewrite" TEXT,
    "status" VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "writing_submissions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "writing_submissions_user_id_created_at_idx" ON "writing_submissions"("user_id", "created_at");

CREATE INDEX "writing_submissions_prompt_id_idx" ON "writing_submissions"("prompt_id");

ALTER TABLE "writing_prompts" ADD CONSTRAINT "writing_prompts_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "writing_submissions" ADD CONSTRAINT "writing_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "writing_submissions" ADD CONSTRAINT "writing_submissions_prompt_id_fkey" FOREIGN KEY ("prompt_id") REFERENCES "writing_prompts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
