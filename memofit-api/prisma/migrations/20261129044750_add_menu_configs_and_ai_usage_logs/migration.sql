-- AlterTable
ALTER TABLE "subscription_plans" ADD COLUMN     "ai_daily_limit" INTEGER,
ADD COLUMN     "allowed_menus" JSONB;

-- CreateTable
CREATE TABLE "plan_menu_configs" (
    "id" SERIAL NOT NULL,
    "plan_code" VARCHAR(50) NOT NULL,
    "enabled_menus" JSONB NOT NULL,
    "ai_daily_limit" INTEGER,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "plan_menu_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_menu_overrides" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "menu_overrides" JSONB,
    "ai_daily_limit_override" INTEGER,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "user_menu_overrides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_usage_logs" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "feature_code" VARCHAR(60) NOT NULL,
    "model_name" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_usage_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plan_menu_configs_plan_code_key" ON "plan_menu_configs"("plan_code");

-- CreateIndex
CREATE UNIQUE INDEX "user_menu_overrides_user_id_key" ON "user_menu_overrides"("user_id");

-- CreateIndex
CREATE INDEX "ai_usage_logs_user_id_created_at_idx" ON "ai_usage_logs"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_usage_logs_created_at_idx" ON "ai_usage_logs"("created_at");

-- AddForeignKey
ALTER TABLE "user_menu_overrides" ADD CONSTRAINT "user_menu_overrides_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_usage_logs" ADD CONSTRAINT "ai_usage_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
