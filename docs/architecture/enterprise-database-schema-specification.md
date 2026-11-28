---
id: architecture-enterprise-database-schema-specification
layer: 3-leaf
keywords: ["enterprise", "schema", "enterprise-database-schema-specification", "ai_prompt_templates", "collections", "exams", "learning_paths", "path_stages", "path_topics", "questions", "quiz_sessions", "reading_passages", "subscription_orders", "subscription_plans", "system_configurations", "user_path_progress", "user_streak_history", "user_subscriptions", "user_vocabulary_progress", "users"]
related_code: []
ai_links: []
---

# THIẾT KẾ KIẾN TRÚC CƠ SỞ DỮ LIỆU ĐA TẦNG & METADATA CHUYÊN SÂU (ENTERPRISE DATA ARCHITECTURE)
**Mục tiêu:** Loại bỏ 100% Hardcode, động hóa toàn bộ tham số hệ thống, cấu hình học tập và Gamification.  
**Quy mô thiết kế:** ~35 - 45 Bảng được chuẩn hóa (Third Normal Form - 3NF).

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (đề xuất lịch sử 42 bảng có game hóa: Tim, EXP, Gems, giải đấu, nhiệm vụ, huy hiệu, mạng xã hội; đặc tả không có các phân hệ này)
> - Quy tắc liên quan: BR-SYS-03, BR-PAY-01..08, BR-GRD-01
> - Chênh lệch với đặc tả: toàn bộ phân hệ 5 (game hóa) và 7 (xã hội) không có trong đặc tả; lộ trình CEFR và Saga Map thuộc OQ-19; thiếu bảng cho sổ lỗi, hạn mức AI theo tính năng và kho đề TOEIC
> - Sai lệch với code: chỉ 18/42 bảng tồn tại trong `memofit-api/prisma/schema.prisma` (36 model). 24 bảng **không tồn tại**: `cefr_levels`, `parts_of_speech`, `exercise_types`, `badge_definitions`, `league_tiers`, `stage_steps`, `passage_vocabularies`, `vocabulary_collocations`, `question_answers`, `exam_question_items`, `quiz_session_details`, `user_bookmarked_vocabs`, `shop_items`, `user_inventory`, `quest_definitions`, `user_active_quests`, `user_badges`, `weekly_leagues`, `user_league_memberships`, `payment_webhook_logs`, `user_friendships`, `notification_templates`, `user_notifications`, `admin_audit_logs`. Ngược lại 18 model có trong schema không được mô tả ở đây. Tài liệu chỉ còn giá trị lịch sử; cột chuẩn xem `enterprise-crm-billing-database-spec.md` hoặc chính `schema.prisma`
> - Điểm chờ chốt: OQ-19

---

## 1. TRIẾT LÝ THIẾT KẾ: NÓI KHÔNG VỚI HARDCODE · Enterprise DB Schema

Trong một ứng dụng giáo dục Gamified quy mô lớn, việc hardcode các giá trị sau đây là một "tử huyệt" kỹ thuật:
1. **Không hardcode tham số Gamification**: Số Tim ban đầu, thời gian hồi Tim, công thức EXP, tỷ lệ thưởng Gems... phải cấu hình được trong DB để Admin có thể chạy chiến dịch khuyến mãi hoặc A/B Testing mà không cần deploy lại backend.
2. **Không hardcode danh mục tham chiếu (Lookup Tables)**: Từ loại (Part of Speech), Cấp độ CEFR, Dạng bài tập, Loại nhiệm vụ, Tier giải đấu... phải là các bảng Master/Lookup có thể thêm bớt linh hoạt.
3. **Không hardcode quy tắc chấm điểm & AI Prompt**: Template prompt của Gemini AI, hệ số phạt khi trả lời chậm, độ nhạy của thuật toán so khớp chuỗi... phải được quản lý tập trung.

---

## 2. PHÂN HỆ 1: METADATA & HỆ THỐNG CẤU HÌNH ĐỘNG (SYSTEM CONFIG & LOOKUPS) · Enterprise DB Schema

Nhóm bảng này đóng vai trò "Bộ não tham chiếu" cho toàn bộ hệ thống.

|  STT  | Tên Bảng                | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết                                                                                                                                                                                                                                                                                                                    |
| :---: | :---------------------- | :----------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | `system_configurations` | `id` (PK)          | **Lưu toàn bộ biến cấu hình động của hệ thống theo cặp Key-Value**:<br>`config_key` (VARCHAR 100, Unique - ví dụ: `HEART_DEFAULT_COUNT`, `HEART_REFILL_MINUTES`, `STREAK_GRACE_HOURS`, `AI_DEFAULT_MODEL`), `config_value` (TEXT/JSONB), `data_type` (STRING/NUMBER/JSON/BOOLEAN), `description`, `is_public` (Frontend có được đọc qua API không). |
| **2** | `cefr_levels`           | `id` (PK)          | **Bảng danh mục Khung tham chiếu trình độ chuẩn**:<br>`code` (VARCHAR 10 - `A1`, `A2`, `B1`, `B2`, `C1`, `C2`), `title`, `description`, `target_vocab_count` (số từ mục tiêu), `order_index`.                                                                                                                                                       |
| **3** | `parts_of_speech`       | `id` (PK)          | **Bảng danh mục từ loại ngữ pháp (thay thế hardcode string pos)**:<br>`code` (VARCHAR 20 - `noun`, `verb`, `adj`, `adv`, `preposition`, `conjunction`), `name_vi`, `name_en`, `abbreviation` (n, v, adj).                                                                                                                                           |
| **4** | `exercise_types`        | `id` (PK)          | **Bảng danh mục các dạng bài tập tương tác**:<br>`code` (VARCHAR 50 - `FLASHCARD`, `CLOZE_TEST`, `SCRAMBLED_SENTENCE`, `COLLOCATION_MATCH`, `READING_COMPREHENSION`, `GUIDED_WRITING`), `name`, `component_name` (tên component bên React), `instruction_template` (hướng dẫn làm bài mẫu).                                                         |
| **5** | `ai_prompt_templates`   | `id` (PK)          | **Bảng quản lý các mẫu Prompt gửi cho Gemini**:<br>`prompt_code` (`GEN_CLOZE`, `GEN_MCQ`, `EXPLAIN_WRITING_ERROR`, `GEN_PASSAGE`), `model_target` (`gemini-2.5-flash`), `system_instruction` (TEXT), `template_body` (TEXT có chứa các biến dạng `{word}`, `{pos}`), `temperature`, `is_active`.                                                    |
| **6** | `badge_definitions`     | `id` (PK)          | **Bảng danh mục các huy hiệu danh dự (Badges/Achievements)**:<br>`code` (`STREAK_7_DAYS`, `VOCAB_100_WORDS`, `PERFECT_LESSON`), `title`, `description`, `icon_url`, `category` (STREAK, LEARNING, SOCIAL), `reward_gems`, `reward_xp`.                                                                                                              |
| **7** | `league_tiers`          | `id` (PK)          | **Bảng danh mục các hạng giải đấu tuần**:<br>`tier_level` (INT 1..10), `code` (`BRONZE`, `SILVER`, `GOLD`, `SAPPHIRE`, `RUBY`, `DIAMOND`), `name`, `icon_url`, `promote_count` (top 10 thăng hạng), `demote_count` (bottom 5 rớt hạng), `reward_multiplier`.                                                                                        |

---

## 3. PHÂN HỆ 2: LỘ TRÌNH HỌC, ĐƠN VỊ BÀI HỌC & BÀI ĐỌC (CURRICULUM ARCHITECTURE) · Enterprise DB Schema

Tách bạch hoàn toàn giữa Lộ trình (Course/Path) $\rightarrow$ Chủ đề (Topics) $\rightarrow$ Đơn vị bài học (Units/Stages) $\rightarrow$ Các bước học (Steps/Exercises).

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **8** | `learning_paths` | `id` (PK) | **Khung lộ trình tổng thể**:<br>`level_id` (FK $\rightarrow$ `cefr_levels`), `title`, `slug`, `description`, `thumbnail_url`, `order_index`, `is_published`. |
| **9** | `path_topics` | `id` (PK) | **Chủ đề bài học trong lộ trình (Ví dụ: Food & Dining, Travel, Work)**:<br>`path_id` (FK $\rightarrow$ `learning_paths`), `title`, `icon_url`, `order_index`, `color_hex`. |
| **10**| `path_stages` (Units) | `id` (PK) | **Từng đơn vị bài học (Unit) trên bản đồ Saga Map**:<br>`topic_id` (FK $\rightarrow$ `path_topics`), `title`, `unit_number`, `order_index`, `stage_type` (VOCAB_READING, VIDEO_LESSON, CHECKPOINT_EXAM), `unlock_xp_required`, `reward_gems`. |
| **11**| `stage_steps` | `id` (PK) | **Quản lý thứ tự các bước trong 1 Unit (Động hóa Unit 3 bước)**:<br>`stage_id` (FK $\rightarrow$ `path_stages`), `step_number` (1, 2, 3), `step_type` (VOCAB_ACQUISITION, CONTEXT_READING, WRITING_APPLICATION), `title`, `description`. |
| **12**| `reading_passages` | `id` (PK) | **Kho đoạn văn đọc hiểu ngắn**:<br>`stage_id` (FK $\rightarrow$ `path_stages`), `title`, `content_text` (TEXT), `audio_url`, `word_count`, `difficulty_score`, `created_at`. |
| **13**| `passage_vocabularies` | PK (`passage_id`, `vocab_id`) | **Bảng liên kết từ vựng xuất hiện trong đoạn văn**:<br>`passage_id` (FK $\rightarrow$ `reading_passages`), `vocabulary_id` (FK $\rightarrow$ `vocabularies`), `start_char_index`, `end_char_index` (giúp frontend highlight từ trên đoạn văn). |

---

## 4. PHÂN HỆ 3: TỪ VỰNG, NGÂN HÀNG CÂU HỎI & BÀI THI (LEXICON & ASSESSMENT) · Enterprise DB Schema

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **14**| `collections` | `id` (PK) | **Bộ sưu tập từ vựng (Hệ thống hoặc do người dùng tự tạo)**:<br>`user_id` (FK $\rightarrow$ `users`, null nếu là hệ thống), `title`, `slug`, `cover_image`, `is_system`, `is_public`. |
| **15**| `vocabularies` | `id` (PK) | **Từ điển từ vựng**:<br>`collection_id` (FK $\rightarrow$ `collections`), `pos_id` (FK $\rightarrow$ `parts_of_speech`), `word`, `ipa`, `meaning`, `audio_url`, `example_sentence`, `example_meaning`. |
| **16**| `vocabulary_collocations`| `id` (PK) | **Các cụm từ đi liền (Phục vụ bài tập Matching/Collocation)**:<br>`vocabulary_id` (FK), `collocation_phrase` (vd: `make a reservation`), `meaning_vi`, `example`. |
| **17**| `questions` | `id` (PK) | **Ngân hàng câu hỏi đa năng**:<br>`exercise_type_id` (FK $\rightarrow$ `exercise_types`), `stage_id` (FK $\rightarrow$ `path_stages`, nullable), `passage_id` (FK $\rightarrow$ `reading_passages`, nullable), `vocabulary_id` (FK, nullable), `prompt_text`, `media_url`, `is_ai_generated`, `is_approved`. |
| **18**| `question_answers` | `id` (PK) | **Tách riêng các đáp án/lựa chọn thay vì để JSON hỗn hợp**:<br>`question_id` (FK $\rightarrow$ `questions`), `answer_text`, `is_correct` (Boolean), `order_index`, `feedback_text` (giải thích tại sao đáp án này đúng/sai). |
| **19**| `exams` | `id` (PK) | **Đề thi đánh giá năng lực / Kiểm tra cuối Level**:<br>`level_id` (FK $\rightarrow$ `cefr_levels`), `title`, `duration_minutes`, `passing_score`, `total_questions`. |
| **20**| `exam_question_items` | PK (`exam_id`, `question_id`)| **Liên kết câu hỏi vào đề thi kèm điểm số từng câu**:<br>`exam_id` (FK), `question_id` (FK), `order_index`, `point_weight` (hệ số điểm). |

---

## 5. PHÂN HỆ 4: TIẾN TRÌNH HỌC TẬP & THUẬT TOÁN SM-2 (LEARNER PROGRESS) · Enterprise DB Schema

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **21**| `user_path_progress` | PK (`user_id`, `stage_id`) | **Tiến độ chặng của học viên**:<br>`user_id` (FK), `stage_id` (FK), `status` (`LOCKED`, `UNLOCKED`, `COMPLETED`), `stars_earned` (0..3 sao), `high_score`, `completed_at`. |
| **22**| `user_vocabulary_progress` | PK (`user_id`, `vocab_id`) | **Thuật toán SM-2 lưu chu kỳ ghi nhớ từng từ**:<br>`user_id` (FK), `vocabulary_id` (FK), `repetitions`, `interval_days`, `ease_factor` (Float), `next_review_date` (Index), `status` (`learning`, `warning`, `mastered`, `expired`), `last_reviewed_at`. |
| **23**| `quiz_sessions` | `id` (PK) | **Phiên làm bài (Unit session, Exam session, SRS review session)**:<br>`user_id` (FK), `session_type` (`UNIT_PRACTICE`, `EXAM`, `SRS_DUE`, `TIME_ATTACK`), `started_at`, `ended_at`, `total_score`, `hearts_consumed`. |
| **24**| `quiz_session_details` | `id` (PK) | **Chi tiết từng câu học viên làm trong phiên**:<br>`session_id` (FK), `question_id` (FK), `user_submitted_answer` (TEXT), `is_correct`, `response_time_ms`, `sm2_quality_rating` (0..5), `created_at`. |
| **25**| `writing_submissions` | `id` (PK) | **Lịch sử học viên làm bài viết câu/đoạn văn & AI nhận xét**:<br>`user_id` (FK), `question_id` (FK), `original_prompt`, `user_text`, `is_passed`, `ai_grammar_analysis` (JSON chi tiết lỗi ngữ pháp & câu sửa), `ai_model_used`, `created_at`. |
| **26**| `user_bookmarked_vocabs`| PK (`user_id`, `vocab_id`) | **Sổ tay từ vựng yêu thích/từ khó cần lưu ý**:<br>`user_id` (FK), `vocabulary_id` (FK), `custom_note`, `created_at`. |

---

## 6. PHÂN HỆ 5: GAMIFICATION, KINH TẾ ẢO & GIẢI ĐẤU (RETENTION ENGINE) · Enterprise DB Schema

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **27**| `user_streak_history` | `id` (PK) | **Lịch sử hoạt động từng ngày (Vẽ GitHub-style Heatmap)**:<br>`user_id` (FK), `activity_date` (Date, Index), `xp_gained`, `lessons_done`, `time_spent_seconds`. |
| **28**| `shop_items` | `id` (PK) | **Danh mục vật phẩm Cửa hàng ảo**:<br>`code` (`STREAK_FREEZE`, `HEART_REFILL_FULL`, `DOUBLE_XP_POTION_15M`), `name`, `description`, `price_gems`, `icon_url`, `item_type` (CONSUMABLE, BOOST, COSMETIC), `is_available`. |
| **29**| `user_inventory` | `id` (PK) | **Túi đồ của học viên**:<br>`user_id` (FK), `item_id` (FK $\rightarrow$ `shop_items`), `quantity`, `expires_at` (nếu là hiệu ứng có hạn giờ như double XP). |
| **30**| `quest_definitions` | `id` (PK) | **Danh mục nhiệm vụ động (Admin cấu hình được)**:<br>`code`, `title`, `description`, `quest_type` (`DAILY`, `WEEKLY`, `SPECIAL_EVENT`), `action_type` (`EARN_XP`, `COMPLETE_LESSON`, `REVIEW_DUE_WORDS`, `PERFECT_SCORE`), `target_count`, `reward_gems`, `reward_xp`. |
| **31**| `user_active_quests` | `id` (PK) | **Tiến trình nhiệm vụ thực tế của học viên trong ngày/tuần**:<br>`user_id` (FK), `quest_id` (FK $\rightarrow$ `quest_definitions`), `current_progress`, `is_completed`, `is_reward_claimed`, `assigned_date`. |
| **32**| `user_badges` | PK (`user_id`, `badge_id`) | **Huy hiệu học viên đã đạt được**:<br>`user_id` (FK), `badge_id` (FK $\rightarrow$ `badge_definitions`), `unlocked_at`. |
| **33**| `weekly_leagues` | `id` (PK) | **Từng kỳ giải đấu tuần cụ thể (Ví dụ: Tuần 45 - 2026)**:<br>`tier_id` (FK $\rightarrow$ `league_tiers`), `start_time`, `end_time`, `is_settled` (đã tổng kết thăng/hạ hạng chưa). |
| **34**| `user_league_memberships`| PK (`league_id`, `user_id`)| **Thành viên trong phòng thi đấu 30 người**:<br>`league_id` (FK), `user_id` (FK), `weekly_xp`, `final_rank`, `status` (`PROMOTED`, `MAINTAINED`, `DEMOTED`). |

---

## 7. PHÂN HỆ 6: TÀI CHÍNH, GÓI CƯỚC & GIAO DỊCH (PAYOS INTEGRATION) · Enterprise DB Schema

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **35**| `subscription_plans` | `id` (PK) | **Danh mục các gói thuê bao PRO (Metadata, không hardcode giá)**:<br>`code` (`PRO_MONTHLY`, `PRO_YEARLY`, `PRO_LIFETIME`), `title`, `description`, `price_vnd`, `duration_days`, `is_featured`, `is_active`. |
| **36**| `subscription_orders` | `id` (PK) | **Đơn hàng đăng ký gói Pro tích hợp VietQR PayOS**:<br>`user_id` (FK), `plan_id` (FK $\rightarrow$ `subscription_plans`), `order_code` (BigInt, Unique), `amount`, `status` (`PENDING`, `PAID`, `CANCELLED`, `EXPIRED`), `payos_payment_link_id`, `created_at`, `paid_at`. |
| **37**| `user_subscriptions` | `id` (PK) | **Thời hạn PRO thực tế của người dùng**:<br>`user_id` (FK, Unique), `plan_id` (FK), `order_id` (FK), `start_date`, `end_date`, `auto_renew` (Boolean), `status` (`ACTIVE`, `EXPIRED`). |
| **38**| `payment_webhook_logs` | `id` (PK) | **Lưu toàn bộ payload Webhook PayOS để đối soát & chống gian lận**:<br>`order_code`, `webhook_data` (JSONB), `signature`, `is_verified` (Boolean), `received_at`. |

---

## 8. PHÂN HỆ 7: TƯƠNG TÁC XÃ HỘI & THÔNG BÁO (SOCIAL & NOTIFICATIONS) · Enterprise DB Schema

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **39**| `user_friendships` | PK (`user_id`, `friend_id`)| **Mối quan hệ bạn bè giữa các học viên**:<br>`user_id` (FK), `friend_id` (FK $\rightarrow$ `users`), `status` (`PENDING`, `ACCEPTED`, `BLOCKED`), `created_at`. |
| **40**| `notification_templates` | `id` (PK) | **Mẫu thông báo hệ thống (In-app & Email)**:<br>`code` (`STREAK_REMINDER_EVENING`, `HEART_FULL`, `LEAGUE_DEMOTION_WARNING`, `FRIEND_CONGRATS`), `title_template`, `body_template`. |
| **41**| `user_notifications` | `id` (PK) | **Hộp thư thông báo của học viên**:<br>`user_id` (FK), `template_id` (FK, nullable), `title`, `content`, `action_url`, `is_read`, `created_at`. |

---

## 9. PHÂN HỆ 8: AUDIT & GIÁM SÁT HỆ THỐNG (ADMIN AUDIT & SYSTEM LOGS) · Enterprise DB Schema

| STT | Tên Bảng | Khóa Chính / Ngoại | Mục Đích & Cấu Trúc Cột Chi Tiết |
| :---: | :--- | :--- | :--- |
| **42**| `admin_audit_logs` | `id` (PK) | **Lưu vết mọi hành động nhạy cảm của Admin**:<br>`admin_id` (FK $\rightarrow$ `users`), `action` (`UPDATE_USER_ROLE`, `DELETE_COLLECTION`, `APPROVE_QUESTION`, `MODIFY_CONFIG`), `target_table`, `target_id`, `before_state` (JSONB), `after_state` (JSONB), `ip_address`, `created_at`. |

---

## 10. BẢNG TỔNG KẾT QUY MÔ & TƯƠNG QUAN · Enterprise DB Schema

```text
[TOÀN BỘ HỆ SINH THÁI CƠ SỞ DỮ LIỆU: 42 BẢNG]
├── Metadata & Lookup Tables (7 bảng): Config, CEFR, POS, ExerciseTypes, AIPrompts, Badges, LeagueTiers
├── Curriculum & Reading (6 bảng): Paths, Topics, Stages, Steps, Passages, PassageVocabs
├── Lexicon & Assessment (7 bảng): Collections, Vocabs, Collocations, Questions, Answers, Exams, ExamItems
├── Progress & SM-2 Engine (6 bảng): PathProgress, VocabProgress, Sessions, Details, WritingSubmissions, Bookmarks
├── Gamification & Economy (8 bảng): StreakHistory, ShopItems, Inventory, Quests, ActiveQuests, UserBadges, Leagues, Memberships
├── Finance & Subscriptions (4 bảng): Plans, Orders, Subscriptions, WebhookLogs
├── Social & Notifications (3 bảng): Friendships, Templates, Notifications
└── Governance & Audit (1 bảng): AdminAuditLogs
```

### ✅ Cam Kết Kiến Trúc: · Enterprise DB Schema
1. **Triệt tiêu 100% Hardcode**: Bất kỳ tham số nào từ thời gian hồi Tim, số EXP thưởng, prompt mẫu của Gemini AI, danh sách từ loại đến các gói thanh toán đều được quản trị bằng dữ liệu bảng Metadata.
2. **Khả năng mở rộng không giới hạn**: Khi muốn thêm một dạng bài tập mới (ví dụ: *Nói/Phát âm*, *Ghép thẻ âm thanh*), Admin chỉ cần thêm 1 dòng vào `exercise_types` và map với Component frontend tương ứng.
3. **Chuẩn hóa quan hệ chặt chẽ**: Toàn bộ quan hệ được ràng buộc Foreign Key có chỉ mục (Index) tối ưu cho việc truy vấn báo cáo và thống kê.
