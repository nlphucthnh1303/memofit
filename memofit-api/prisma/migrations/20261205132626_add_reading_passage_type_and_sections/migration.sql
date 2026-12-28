-- AlterTable
ALTER TABLE "reading_passages" ADD COLUMN     "passage_type" VARCHAR(20) NOT NULL DEFAULT 'SINGLE',
ADD COLUMN     "sections" JSONB;
