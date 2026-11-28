-- AlterTable
ALTER TABLE "vocabularies" ADD COLUMN     "image_url" VARCHAR(500),
ADD COLUMN     "lesson_id" INTEGER;

-- CreateTable
CREATE TABLE "foundation_units" (
    "id" SERIAL NOT NULL,
    "collection_id" INTEGER,
    "unit_number" INTEGER NOT NULL DEFAULT 1,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "cefr_level" VARCHAR(20) DEFAULT 'A2',
    "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
    "image_url" VARCHAR(500),
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "foundation_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "foundation_lessons" (
    "id" SERIAL NOT NULL,
    "unit_id" INTEGER NOT NULL,
    "lesson_number" INTEGER NOT NULL DEFAULT 1,
    "title" VARCHAR(255) NOT NULL,
    "topic_summary" VARCHAR(500),
    "image_url" VARCHAR(500),
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "access_tier" VARCHAR(20) NOT NULL DEFAULT 'FREE',
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "foundation_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "foundation_units_order_index_is_delete_idx" ON "foundation_units"("order_index", "is_delete");

-- CreateIndex
CREATE INDEX "foundation_lessons_unit_id_order_index_is_delete_idx" ON "foundation_lessons"("unit_id", "order_index", "is_delete");

-- CreateIndex
CREATE INDEX "idx_vocab_lesson" ON "vocabularies"("lesson_id");

-- AddForeignKey
ALTER TABLE "foundation_units" ADD CONSTRAINT "foundation_units_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "foundation_lessons" ADD CONSTRAINT "foundation_lessons_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "foundation_units"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocabularies" ADD CONSTRAINT "vocabularies_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "foundation_lessons"("id") ON DELETE SET NULL ON UPDATE CASCADE;
