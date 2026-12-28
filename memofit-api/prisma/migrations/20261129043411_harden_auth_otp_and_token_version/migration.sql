-- AlterTable
ALTER TABLE "password_resets" ADD COLUMN     "failed_attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "locked_at" TIMESTAMP(6),
ALTER COLUMN "otp" SET DATA TYPE VARCHAR(64);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "token_version" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "password_resets_email_type_idx" ON "password_resets"("email", "type");
