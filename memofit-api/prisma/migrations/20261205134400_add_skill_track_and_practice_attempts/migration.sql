-- AlterTable
ALTER TABLE "user_study_goals" ADD COLUMN     "skill_track" VARCHAR(20) NOT NULL DEFAULT 'FOUR_SKILLS';

-- CreateTable
CREATE TABLE "practice_attempts" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "skill" VARCHAR(30) NOT NULL,
    "toeic_part" VARCHAR(20),
    "topic_id" INTEGER,
    "question_id" INTEGER,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "score" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "practice_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "practice_attempts_user_id_skill_idx" ON "practice_attempts"("user_id", "skill");

-- CreateIndex
CREATE INDEX "practice_attempts_user_id_created_at_idx" ON "practice_attempts"("user_id", "created_at");

-- AddForeignKey
ALTER TABLE "practice_attempts" ADD CONSTRAINT "practice_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
