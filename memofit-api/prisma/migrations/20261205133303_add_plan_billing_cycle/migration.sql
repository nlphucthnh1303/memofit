-- AlterTable
ALTER TABLE "subscription_plans" ADD COLUMN     "billing_cycle" VARCHAR(20) NOT NULL DEFAULT 'MONTHLY';
