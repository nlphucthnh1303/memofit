-- AlterTable
ALTER TABLE "questions" ADD COLUMN     "moderation_status" VARCHAR(20) NOT NULL DEFAULT 'APPROVED',
ADD COLUMN     "rejection_reason" TEXT,
ADD COLUMN     "toeic_band" VARCHAR(20);
