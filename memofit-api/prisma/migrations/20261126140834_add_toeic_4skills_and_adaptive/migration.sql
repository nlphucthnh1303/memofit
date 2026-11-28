-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "question_mode" ADD VALUE 'COLLOCATION_MATCHING';
ALTER TYPE "question_mode" ADD VALUE 'SENTENCE_INSERTION';
ALTER TYPE "question_mode" ADD VALUE 'PARAPHRASE';
ALTER TYPE "question_mode" ADD VALUE 'SENTENCE_BUILDING';
ALTER TYPE "question_mode" ADD VALUE 'ERROR_CORRECTION';
ALTER TYPE "question_mode" ADD VALUE 'LISTEN_SELECT';
ALTER TYPE "question_mode" ADD VALUE 'DICTATION';
ALTER TYPE "question_mode" ADD VALUE 'GAP_FILL_AUDIO';
ALTER TYPE "question_mode" ADD VALUE 'SPEAK_READ_ALOUD';
ALTER TYPE "question_mode" ADD VALUE 'SPEAK_DESCRIBE_PICTURE';
ALTER TYPE "question_mode" ADD VALUE 'SPEAK_RESPOND_PROMPT';
ALTER TYPE "question_mode" ADD VALUE 'WRITE_PICTURE_SENTENCE';
ALTER TYPE "question_mode" ADD VALUE 'WRITE_EMAIL_RESPONSE';
ALTER TYPE "question_mode" ADD VALUE 'WRITE_OPINION_ESSAY';

-- AlterTable
ALTER TABLE "collections" ADD COLUMN     "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
ADD COLUMN     "cefr_level" VARCHAR(20) DEFAULT 'A2',
ADD COLUMN     "grammar_notes" JSONB,
ADD COLUMN     "skill_category" VARCHAR(50) DEFAULT 'FOUNDATION';

-- AlterTable
ALTER TABLE "learning_paths" ADD COLUMN     "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
ADD COLUMN     "track_type" VARCHAR(30) NOT NULL DEFAULT 'TOEIC';

-- AlterTable
ALTER TABLE "path_stages" ADD COLUMN     "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
ADD COLUMN     "skill" VARCHAR(30) DEFAULT 'FOUNDATION',
ADD COLUMN     "toeic_part" VARCHAR(30);

-- AlterTable
ALTER TABLE "questions" ADD COLUMN     "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
ADD COLUMN     "audio_url" VARCHAR(500),
ADD COLUMN     "cefr_level" VARCHAR(20) DEFAULT 'B1',
ADD COLUMN     "collection_id" INTEGER,
ADD COLUMN     "grammar_point" VARCHAR(150),
ADD COLUMN     "image_url" VARCHAR(500),
ADD COLUMN     "is_reference" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "skill" VARCHAR(30) DEFAULT 'READING',
ADD COLUMN     "template_id" INTEGER,
ADD COLUMN     "toeic_part" VARCHAR(30),
ADD COLUMN     "transcript" TEXT,
ADD COLUMN     "vocabulary_tags" JSONB;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "ai_credits_remaining" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "ai_credits_reset_at" TIMESTAMP(6);

-- AlterTable
ALTER TABLE "writing_prompts" ADD COLUMN     "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
ADD COLUMN     "image_url" VARCHAR(500),
ADD COLUMN     "is_reference" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "toeic_part" VARCHAR(30) DEFAULT 'WRITING_PART_3';

-- CreateTable
CREATE TABLE "speaking_prompts" (
    "id" SERIAL NOT NULL,
    "collection_id" INTEGER,
    "toeic_part" VARCHAR(30) NOT NULL DEFAULT 'SPEAKING_PART_1',
    "title" VARCHAR(255) NOT NULL,
    "level" VARCHAR(20) NOT NULL DEFAULT 'B1',
    "prompt_text" TEXT NOT NULL,
    "context_text" TEXT,
    "image_url" VARCHAR(500),
    "audio_url" VARCHAR(500),
    "prep_seconds" INTEGER NOT NULL DEFAULT 30,
    "speak_seconds" INTEGER NOT NULL DEFAULT 45,
    "target_keywords" JSONB,
    "sample_answer" TEXT,
    "access_tier" VARCHAR(20) NOT NULL DEFAULT 'PRO',
    "is_reference" BOOLEAN NOT NULL DEFAULT false,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "speaking_prompts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speaking_submissions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "prompt_id" INTEGER,
    "transcript" TEXT NOT NULL,
    "duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "target_keywords" JSONB,
    "used_keywords" JSONB,
    "score" INTEGER,
    "fluency_score" INTEGER,
    "pronunciation_score" INTEGER,
    "grammar_score" INTEGER,
    "vocabulary_score" INTEGER,
    "ai_feedback" JSONB,
    "suggested_response" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "speaking_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_error_logs" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "skill" VARCHAR(30) NOT NULL,
    "toeic_part" VARCHAR(30),
    "error_category" VARCHAR(50) NOT NULL,
    "error_pattern" VARCHAR(255) NOT NULL,
    "source_type" VARCHAR(30) NOT NULL,
    "source_id" INTEGER,
    "question_id" INTEGER,
    "vocabulary_id" INTEGER,
    "detail" JSONB,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "occurrence_count" INTEGER NOT NULL DEFAULT 1,
    "last_occurred_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_error_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "speaking_prompts_toeic_part_is_delete_idx" ON "speaking_prompts"("toeic_part", "is_delete");

-- CreateIndex
CREATE INDEX "speaking_submissions_user_id_created_at_idx" ON "speaking_submissions"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "user_error_logs_user_id_resolved_skill_idx" ON "user_error_logs"("user_id", "resolved", "skill");

-- CreateIndex
CREATE INDEX "questions_skill_toeic_part_is_approved_is_delete_idx" ON "questions"("skill", "toeic_part", "is_approved", "is_delete");

-- CreateIndex
CREATE INDEX "questions_is_reference_is_delete_idx" ON "questions"("is_reference", "is_delete");

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_prompts" ADD CONSTRAINT "speaking_prompts_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_submissions" ADD CONSTRAINT "speaking_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_submissions" ADD CONSTRAINT "speaking_submissions_prompt_id_fkey" FOREIGN KEY ("prompt_id") REFERENCES "speaking_prompts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_error_logs" ADD CONSTRAINT "user_error_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_error_logs" ADD CONSTRAINT "user_error_logs_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_error_logs" ADD CONSTRAINT "user_error_logs_vocabulary_id_fkey" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabularies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
