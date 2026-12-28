-- CreateTable
CREATE TABLE "integration_configs" (
    "id" SERIAL NOT NULL,
    "service_code" VARCHAR(60) NOT NULL,
    "service_name" VARCHAR(120) NOT NULL,
    "config_key" VARCHAR(100) NOT NULL,
    "config_value" TEXT NOT NULL,
    "is_secret" BOOLEAN NOT NULL DEFAULT false,
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "integration_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "integration_configs_config_key_key" ON "integration_configs"("config_key");

-- CreateIndex
CREATE INDEX "integration_configs_service_code_idx" ON "integration_configs"("service_code");
