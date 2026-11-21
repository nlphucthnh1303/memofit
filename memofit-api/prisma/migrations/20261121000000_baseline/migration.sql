CREATE TYPE "question_mode" AS ENUM ('LISTEN_TYPE_MEANING', 'LISTEN_TYPE_WORD', 'SEE_WORD_TYPE_MEANING', 'SEE_MEANING_TYPE_WORD', 'CLOZE_TEST', 'MULTIPLE_CHOICE');

CREATE TYPE "session_mode" AS ENUM ('normal', 'time_attack');

CREATE TYPE "status_type" AS ENUM ('learning', 'mastered', 'warning', 'expired');

CREATE TYPE "user_role" AS ENUM ('USER', 'PRO_USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN');

CREATE TABLE "system_configurations" (
    "id" SERIAL NOT NULL,
    "config_key" VARCHAR(100) NOT NULL,
    "config_value" TEXT NOT NULL,
    "data_type" VARCHAR(50) NOT NULL DEFAULT 'STRING',
    "description" TEXT,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "system_configurations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_prompt_templates" (
    "id" SERIAL NOT NULL,
    "prompt_code" VARCHAR(100) NOT NULL,
    "system_prompt" TEXT NOT NULL,
    "template_body" TEXT NOT NULL,
    "temperature" DOUBLE PRECISION DEFAULT 0.7,
    "model_name" VARCHAR(100) NOT NULL DEFAULT 'gemini-2.5-flash',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "ai_prompt_templates_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "admin_roles" (
    "id" SERIAL NOT NULL,
    "role_code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "admin_roles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "admin_permissions" (
    "id" SERIAL NOT NULL,
    "role_id" INTEGER NOT NULL,
    "module" VARCHAR(50) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_permissions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "role_id" INTEGER,
    "username" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(20),
    "avatar_url" VARCHAR(500),
    "role" "user_role" DEFAULT 'USER',
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "current_streak" INTEGER DEFAULT 0,
    "longest_streak" INTEGER DEFAULT 0,
    "last_login_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "password_resets" (
    "id" SERIAL NOT NULL,
    "otp" VARCHAR(6) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER,
    "email" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'REGISTER',

    CONSTRAINT "password_resets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_streak_history" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "study_date" DATE NOT NULL,
    "words_learned" INTEGER NOT NULL DEFAULT 0,
    "study_time_seconds" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_streak_history_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_study_goals" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "daily_target_minutes" INTEGER NOT NULL DEFAULT 15,
    "daily_words_target" INTEGER NOT NULL DEFAULT 10,
    "target_band" VARCHAR(50),
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "user_study_goals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "subscription_plans" (
    "id" SERIAL NOT NULL,
    "plan_code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "duration_days" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "discount_price" INTEGER,
    "features" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscription_plans_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_subscriptions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "plan_id" INTEGER NOT NULL,
    "start_date" TIMESTAMP(6) NOT NULL,
    "end_date" TIMESTAMP(6) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    "is_auto_renew" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "subscription_orders" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "plan_id" INTEGER,
    "order_code" BIGINT NOT NULL,
    "plan_type" VARCHAR(50) NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    "payos_payment_link_id" VARCHAR(255),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paid_at" TIMESTAMP(6),

    CONSTRAINT "subscription_orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payment_transactions" (
    "id" SERIAL NOT NULL,
    "order_id" INTEGER NOT NULL,
    "transaction_reference" VARCHAR(255) NOT NULL,
    "amount" INTEGER NOT NULL,
    "payment_gateway" VARCHAR(50) NOT NULL DEFAULT 'PayOS',
    "raw_payload" JSONB,
    "status" VARCHAR(50) NOT NULL DEFAULT 'SUCCESS',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_transactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "learning_paths" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "target_band" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_paths_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "path_topics" (
    "id" SERIAL NOT NULL,
    "path_id" INTEGER NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "path_topics_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "path_stages" (
    "id" SERIAL NOT NULL,
    "path_id" INTEGER NOT NULL,
    "topic_id" INTEGER,
    "passage_id" INTEGER,
    "title" VARCHAR(255) NOT NULL,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "collection_id" INTEGER,
    "video_id" INTEGER,
    "exam_id" INTEGER,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "path_stages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "reading_passages" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "level" VARCHAR(50),
    "audio_url" VARCHAR(500),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "reading_passages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "collections" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "cover_image" VARCHAR(255),
    "is_system" BOOLEAN NOT NULL DEFAULT true,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "vocabularies" (
    "id" SERIAL NOT NULL,
    "collection_id" INTEGER,
    "word" VARCHAR(255) NOT NULL,
    "pos" VARCHAR(50),
    "ipa" VARCHAR(100),
    "meaning" TEXT,
    "audio_url" VARCHAR(500),
    "example_sentence" TEXT,
    "example_meaning" TEXT,
    "collocations" JSONB,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "vocabularies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_saved_vocabularies" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "vocabulary_id" INTEGER NOT NULL,
    "personal_note" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_saved_vocabularies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "vocabulary_tags" (
    "id" SERIAL NOT NULL,
    "vocabulary_id" INTEGER,
    "tag_name" VARCHAR(50) NOT NULL,
    "slug" VARCHAR(50) NOT NULL,

    CONSTRAINT "vocabulary_tags_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "questions" (
    "id" SERIAL NOT NULL,
    "stage_id" INTEGER,
    "passage_id" INTEGER,
    "vocabulary_id" INTEGER,
    "step_number" INTEGER DEFAULT 1,
    "question_type" "question_mode" NOT NULL,
    "question_text" TEXT,
    "options" JSONB,
    "correct_answer" TEXT,
    "wrong_answers" JSONB,
    "explanation" TEXT,
    "is_ai_generated" BOOLEAN DEFAULT false,
    "is_approved" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "exams" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "total_questions" INTEGER,
    "duration_minutes" INTEGER,
    "passing_score" INTEGER,
    "time_limit_minutes" INTEGER,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "exams_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "exam_questions" (
    "id" SERIAL NOT NULL,
    "exam_id" INTEGER,
    "question_id" INTEGER,
    "order_index" INTEGER NOT NULL DEFAULT 0,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "exam_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "writing_prompts" (
    "id" SERIAL NOT NULL,
    "stage_id" INTEGER,
    "prompt_text" TEXT NOT NULL,
    "target_keywords" JSONB,
    "model_answer" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "writing_prompts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_path_progress" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "stage_id" INTEGER NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "score" INTEGER DEFAULT 0,
    "completed_at" TIMESTAMP(6),

    CONSTRAINT "user_path_progress_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_vocabulary_progress" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "vocabulary_id" INTEGER,
    "repetitions" INTEGER DEFAULT 0,
    "interval_days" INTEGER DEFAULT 0,
    "ease_factor" DOUBLE PRECISION DEFAULT 2.5,
    "next_review_date" TIMESTAMP(6),
    "status" "status_type" DEFAULT 'learning',
    "last_reviewed_at" TIMESTAMP(6),
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "user_vocabulary_progress_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quiz_sessions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "exam_id" INTEGER,
    "mode" "session_mode" DEFAULT 'normal',
    "session_type" VARCHAR(50),
    "started_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMP(6),
    "results_data" JSONB,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "quiz_sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quiz_results" (
    "id" SERIAL NOT NULL,
    "session_id" INTEGER,
    "vocabulary_id" INTEGER,
    "question_id" INTEGER,
    "user_answer" TEXT,
    "is_correct" BOOLEAN,
    "sm2_score" INTEGER,
    "response_time_ms" INTEGER,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',

    CONSTRAINT "quiz_results_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "interactive_videos" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "video_url" VARCHAR(500) NOT NULL,
    "duration_s" INTEGER,
    "level" VARCHAR(50),
    "category" VARCHAR(100),
    "subtitles_data" JSONB,
    "is_delete" BIT(1) NOT NULL DEFAULT '0',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interactive_videos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "video_subtitles" (
    "id" SERIAL NOT NULL,
    "video_id" INTEGER NOT NULL,
    "start_time" DOUBLE PRECISION NOT NULL,
    "end_time" DOUBLE PRECISION NOT NULL,
    "text_en" TEXT NOT NULL,
    "text_vi" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "video_subtitles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "system_configurations_config_key_key" ON "system_configurations"("config_key");

CREATE UNIQUE INDEX "ai_prompt_templates_prompt_code_key" ON "ai_prompt_templates"("prompt_code");

CREATE UNIQUE INDEX "admin_roles_role_code_key" ON "admin_roles"("role_code");

CREATE UNIQUE INDEX "admin_permissions_role_id_module_action_key" ON "admin_permissions"("role_id", "module", "action");

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE UNIQUE INDEX "user_streak_history_user_id_study_date_key" ON "user_streak_history"("user_id", "study_date");

CREATE UNIQUE INDEX "user_study_goals_user_id_key" ON "user_study_goals"("user_id");

CREATE UNIQUE INDEX "subscription_plans_plan_code_key" ON "subscription_plans"("plan_code");

CREATE UNIQUE INDEX "subscription_orders_order_code_key" ON "subscription_orders"("order_code");

CREATE UNIQUE INDEX "payment_transactions_transaction_reference_key" ON "payment_transactions"("transaction_reference");

CREATE INDEX "idx_vocab_collection" ON "vocabularies"("collection_id");

CREATE UNIQUE INDEX "vocabularies_word_pos_collection_id_key" ON "vocabularies"("word", "pos", "collection_id");

CREATE UNIQUE INDEX "user_saved_vocabularies_user_id_vocabulary_id_key" ON "user_saved_vocabularies"("user_id", "vocabulary_id");

CREATE INDEX "vocabulary_tags_slug_idx" ON "vocabulary_tags"("slug");

CREATE UNIQUE INDEX "user_path_progress_user_id_stage_id_key" ON "user_path_progress"("user_id", "stage_id");

CREATE INDEX "idx_user_vocab_progress_next_review" ON "user_vocabulary_progress"("next_review_date");

CREATE INDEX "idx_quiz_sessions_exam" ON "quiz_sessions"("exam_id");

CREATE INDEX "idx_quiz_results_user" ON "quiz_results"("session_id");

ALTER TABLE "admin_permissions" ADD CONSTRAINT "admin_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "admin_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "admin_roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "password_resets" ADD CONSTRAINT "password_resets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_streak_history" ADD CONSTRAINT "user_streak_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_study_goals" ADD CONSTRAINT "user_study_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_subscriptions" ADD CONSTRAINT "user_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_subscriptions" ADD CONSTRAINT "user_subscriptions_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "subscription_orders" ADD CONSTRAINT "subscription_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "subscription_orders" ADD CONSTRAINT "subscription_orders_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "subscription_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "path_topics" ADD CONSTRAINT "path_topics_path_id_fkey" FOREIGN KEY ("path_id") REFERENCES "learning_paths"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "path_stages" ADD CONSTRAINT "path_stages_path_id_fkey" FOREIGN KEY ("path_id") REFERENCES "learning_paths"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "path_stages" ADD CONSTRAINT "path_stages_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "path_topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "path_stages" ADD CONSTRAINT "path_stages_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "reading_passages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "collections" ADD CONSTRAINT "collections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "vocabularies" ADD CONSTRAINT "vocabularies_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "user_saved_vocabularies" ADD CONSTRAINT "user_saved_vocabularies_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_saved_vocabularies" ADD CONSTRAINT "user_saved_vocabularies_vocabulary_id_fkey" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabularies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "vocabulary_tags" ADD CONSTRAINT "vocabulary_tags_vocabulary_id_fkey" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabularies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "questions" ADD CONSTRAINT "questions_vocabulary_id_fkey" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabularies"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "questions" ADD CONSTRAINT "questions_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "path_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "questions" ADD CONSTRAINT "questions_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "reading_passages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "writing_prompts" ADD CONSTRAINT "writing_prompts_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "path_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "user_path_progress" ADD CONSTRAINT "user_path_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "user_path_progress" ADD CONSTRAINT "user_path_progress_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "path_stages"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "user_vocabulary_progress" ADD CONSTRAINT "user_vocabulary_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "user_vocabulary_progress" ADD CONSTRAINT "user_vocabulary_progress_vocabulary_id_fkey" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabularies"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "quiz_sessions" ADD CONSTRAINT "quiz_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "quiz_sessions" ADD CONSTRAINT "quiz_sessions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

ALTER TABLE "quiz_results" ADD CONSTRAINT "quiz_results_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "quiz_results" ADD CONSTRAINT "quiz_results_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "quiz_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "quiz_results" ADD CONSTRAINT "quiz_results_vocabulary_id_fkey" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabularies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "video_subtitles" ADD CONSTRAINT "video_subtitles_video_id_fkey" FOREIGN KEY ("video_id") REFERENCES "interactive_videos"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

