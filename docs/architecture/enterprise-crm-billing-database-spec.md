---
id: architecture-enterprise-crm-billing-database-spec
layer: 3-leaf
keywords: ["enterprise-crm-billing-database-spec", "admin_permissions", "admin_roles", "ai_prompt_templates", "collections", "exam_questions", "exams", "interactive_videos", "learning_paths", "password_resets", "path_stages", "path_topics", "payment_transactions", "questions", "quiz_results", "quiz_sessions", "reading_passages", "subscription_orders", "subscription_plans", "system_configurations"]
related_code: []
ai_links: []
---

# KIẾN TRÚC CƠ SỞ DỮ LIỆU ĐA TẦNG TOÀN DIỆN CHO MEMOFIT (28 BẢNG CHUẨN DOANH NGHIỆP)
**Định hướng thiết kế:** 
- Tối giản, hiện đại (Minimalist & Sleek), không game hóa áp lực (không tim, không cày EXP).
- **Hoàn thiện đầy đủ phân hệ Vận hành Doanh nghiệp (Business & Operations)**: Quản lý khách hàng/học viên (CRM), Quản lý đăng ký thuê bao (Subscriptions Lifecycle), Phân quyền quản trị linh hoạt (RBAC), và Đối soát doanh thu PayOS.
- **Triệt tiêu 100% Hardcode**: Động hóa toàn bộ tham số qua Metadata.

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (thiết kế 28 bảng; phần TOEIC đã được thay thế bởi FEAT-TOEIC-003..010 và `toeic-target-architecture.md`)
> - Quy tắc liên quan: BR-SYS-03, BR-PAY-01..08, BR-ADM-10..13, BR-ADP-01, BR-LIM-04
> - Chênh lệch với đặc tả: không có chỗ lưu hạn mức AI theo tính năng (OQ-06), lượt gọi AI theo ngày (BR-ADM-13), mã kích hoạt/đơn nâng cấp thủ công (BR-ADM-12); lộ trình CEFR, video, CRM 360°, PayOS thật ngoài phạm vi (OQ-19)
> - Sai lệch với code: `memofit-api/prisma/schema.prisma` có **36 model**, không phải 28: 30 bảng trong migration `20261121000000_baseline` (28 bảng ở đây + `quiz_results` là bảng riêng + `video_subtitles`) và 6 bảng trong 3 migration chưa commit (`writing_submissions`, `speaking_prompts`, `speaking_submissions`, `user_error_logs`, `foundation_units`, `foundation_lessons`), không bảng nào trong 8 bảng này được mô tả dưới đây. Các dòng "Cột" đã được sửa theo `schema.prisma` ngày rà soát; `payment_transactions` có trong schema nhưng không có code nào ghi vào; `admin_permissions` không được dùng để chặn quyền (mọi route dùng `requireRole`, `requirePermission` không được gắn ở route nào)
> - Điểm chờ chốt: OQ-05, OQ-06, OQ-17, OQ-18, OQ-19

---

## BẢNG TỔNG QUAN 28 BẢNG (MAPPING 7 PHÂN HỆ) · DB 28 Bảng

| Phân Hệ | Số Lượng Bảng | Danh Sách Tên Bảng (Prisma Model) |
| :--- | :---: | :--- |
| **1. Quản Trị Hệ Thống, RBAC & AI** | 4 | `system_configurations`, `ai_prompt_templates`, `admin_roles`, `admin_permissions` |
| **2. Học Viên, Khách Hàng (CRM) & Hồ Sơ** | 4 | `users`, `password_resets`, `user_streak_history`, `user_study_goals` |
| **3. Thuê Bao, Gói Cước & Thanh Toán PayOS** | 4 | `subscription_plans`, `user_subscriptions`, `subscription_orders`, `payment_transactions` |
| **4. Lộ Trình Học & Đơn Vị Bài Học** | 4 | `learning_paths`, `path_topics`, `path_stages`, `reading_passages` |
| **5. Kho Từ Vựng & Sổ Tay Cá Nhân** | 4 | `collections`, `vocabularies`, `user_saved_vocabularies`, `vocabulary_tags` |
| **6. Ngân Hàng Đề Thi & Bài Tập Tương Tác** | 4 | `questions`, `exams`, `exam_questions`, `writing_prompts` |
| **7. Tiến Trình Học, SM-2 & Video Tương Tác** | 4 | `user_path_progress`, `user_vocabulary_progress`, `quiz_sessions`, `interactive_videos` |
| **TỔNG CỘNG** | **28** | **Đầy đủ năng lực vận hành thực tế, mở rộng không giới hạn** |

---

## CHI TIẾT 28 BẢNG THEO TỪNG PHÂN HỆ CHUYÊN BIỆT · DB 28 Bảng

### PHÂN HỆ 1: QUẢN TRỊ HỆ THỐNG, PHÂN QUYỀN (RBAC) & GEMINI AI (4 BẢNG) · DB 28 Bảng

Phân quyền Admin đa tầng (Dynamic RBAC) giúp phân định rõ quyền của Giáo viên (chỉ soạn bài), CSKH (chỉ xem thông tin học viên và hóa đơn), và Quản trị viên cấp cao (toàn quyền).

1. **`system_configurations`**:
   * **Mục đích**: Lưu tham số vận hành không hardcode: Model AI mặc định (`gemini-2.5-flash`), thời gian làm bài thi, thông tin liên hệ hỗ trợ...
   * **Cột**: `id`, `config_key` (Unique), `config_value` (TEXT/JSON), `data_type`, `description`, `is_public`.
2. **`ai_prompt_templates`**:
   * **Mục đích**: Quản lý mẫu Prompt gửi cho Gemini (sinh bài đọc B1, sinh câu hỏi trắc nghiệm/điền từ, giải thích lỗi ngữ pháp bài viết).
   * **Cột**: `id`, `prompt_code` (Unique), `system_prompt`, `template_body`, `temperature`, `model_name`.
3. **`admin_roles`**:
   * **Mục đích**: Bảng định nghĩa các vai trò quản trị linh hoạt thay vì fix cứng Enum (`SUPER_ADMIN`, `CONTENT_CREATOR`/Giáo viên, `FINANCE_ADMIN`/Kế toán, `CUSTOMER_SUPPORT`/CSKH).
   * **Cột**: `id`, `role_code` (Unique), `name`, `description`, `is_system` (Boolean).
4. **`admin_permissions`**:
   * **Mục đích**: Bảng ma trận quyền hạn chi tiết (Permission Matrix) gán cho Role.
   * **Cột**: `id`, `role_id` (FK $\rightarrow$ `admin_roles`), `module` (`USERS`, `VOCABULARY`, `ORDERS`, `CURRICULUM`, `AI_STUDIO`), `action` (`CREATE`, `READ`, `UPDATE`, `DELETE`, `APPROVE`).

---

### PHÂN HỆ 2: HỌC VIÊN, KHÁCH HÀNG (CRM) & HỒ SƠ HỌC TẬP (4 BẢNG) · DB 28 Bảng

Hỗ trợ Admin theo dõi 360 độ vòng đời của học viên (User 360 Profile).

5. **`users`**:
   * **Mục đích**: Bảng tài khoản trung tâm của học viên và nhân sự quản trị.
   * **Cột**: `id`, `role_id` (FK $\rightarrow$ `admin_roles`, nullable), `username`, `email` (Unique), `password_hash`, `phone_number`, `avatar_url`, `role` (enum `user_role`: `USER`, `PRO_USER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`), `status` (VarChar, mặc định `ACTIVE`; đăng ký tạo `PENDING_VERIFICATION`), `current_streak`, `longest_streak`, `ai_credits_remaining` (mặc định 5), `ai_credits_reset_at`, `last_login_at`, `created_at`, `updated_at`, `is_delete` (Bit).
6. **`password_resets`**:
   * **Mục đích**: Quản lý OTP 6 số xác thực đăng ký tài khoản và quên mật khẩu (hạn 5 phút).
   * **Cột**: `id`, `user_id` (FK, nullable), `email`, `otp`, `type` (mặc định `REGISTER`), `expires_at`, `created_at`.
7. **`user_streak_history`**:
   * **Mục đích**: Log hoạt động từng ngày vẽ biểu đồ nhiệt (GitHub-style Heatmap) trên Profile học viên, ghi nhận thói quen học tập bền bỉ.
   * **Cột**: `id`, `user_id` (FK), `study_date` (Date, Unique cùng `user_id`), `words_learned`, `study_time_seconds`, `created_at`.
8. **`user_study_goals`**:
   * **Mục đích**: Cấu hình mục tiêu học tập cá nhân của học viên (ví dụ: mục tiêu học 15 phút/ngày hoặc 10 từ mới/ngày) để hiển thị thanh tiến độ mượt mà.
   * **Cột**: `id`, `user_id` (FK, Unique), `daily_target_minutes`, `daily_words_target`, `target_band`, `updated_at` (không có cột giờ nhắc).

---

### PHÂN HỆ 3: THUÊ BAO (SUBSCRIPTIONS), GÓI CƯỚC & THANH TOÁN PAYOS (4 BẢNG) · DB 28 Bảng

Hoàn thiện trọn vẹn luồng thanh toán, kích hoạt gói cước và quản lý khách hàng trả phí.

9. **`subscription_plans`**:
   * **Mục đích**: Danh mục các gói thuê bao PRO (Metadata động, không hardcode giá tiền).
   * **Cột**: `id`, `plan_code` (Unique), `name`, `description`, `duration_days`, `price`, `discount_price`, `features` (Json), `is_active`, `created_at`.
10. **`user_subscriptions`**:
    * **Mục đích**: Quản lý vòng đời gói thuê bao hiện tại của học viên (Thời hạn hiệu lực, trạng thái gia hạn).
    * **Cột**: `id`, `user_id` (FK, không Unique), `plan_id` (FK $\rightarrow$ `subscription_plans`), `start_date`, `end_date`, `status` (mặc định `ACTIVE`), `is_auto_renew`, `created_at`.
11. **`subscription_orders`**:
    * **Mục đích**: Đơn hàng mua gói dịch vụ kết nối với VietQR PayOS.
    * **Cột**: `id`, `user_id` (FK), `plan_id` (FK, nullable), `order_code` (BigInt, Unique), `plan_type`, `amount`, `status` (mặc định `PENDING`), `payos_payment_link_id`, `created_at`, `paid_at`.
12. **`payment_transactions`**:
    * **Mục đích**: Bảng đối soát tài chính chi tiết (Financial Reconciliation Log), lưu vết mã giao dịch ngân hàng từ PayOS Webhook (phục vụ Admin kiểm tra khiếu nại).
    * **Cột**: `id`, `order_id` (FK $\rightarrow$ `subscription_orders`), `transaction_reference` (Unique), `amount`, `payment_gateway` (mặc định `PayOS`), `raw_payload` (Json), `status`, `created_at`.

---

### PHÂN HỆ 4: LỘ TRÌNH HỌC & ĐỌC HIỂU NGỮ CẢNH (4 BẢNG) · DB 28 Bảng

13. **`learning_paths`**:
    * **Mục đích**: Cây lộ trình tổng thể theo khung chuẩn quốc tế CEFR (Level A1 $\rightarrow$ C2).
    * **Cột**: `id`, `title`, `target_band`, `track_type` (mặc định `TOEIC`), `access_tier`, `description`, `order_index`, `is_delete`, `created_at`.
14. **`path_topics`**:
    * **Mục đích**: Chủ đề ngữ cảnh bài học (Ăn uống, Du lịch, Công nghệ, Giao tiếp hàng ngày).
    * **Cột**: `id`, `path_id` (FK), `title`, `description`, `order_index`, `is_delete`, `created_at`.
15. **`path_stages`**:
    * **Mục đích**: Từng bài học Unit trên bản đồ lộ trình (thanh lịch, mở khóa dần).
    * **Cột**: `id`, `path_id` (FK), `topic_id` (FK, nullable), `passage_id` (FK $\rightarrow$ `reading_passages`, nullable), `title`, `skill`, `toeic_part`, `access_tier`, `order_index`, `collection_id`, `video_id`, `exam_id`, `is_delete`, `created_at`.
16. **`reading_passages`**:
    * **Mục đích**: Đoạn văn ngắn B1 của Unit kèm file âm thanh phát âm mẫu và mảng ID từ vựng liên quan (`target_vocab_ids`).
    * **Cột**: `id`, `title`, `content` (TEXT), `level`, `audio_url`, `created_at`, `updated_at`, `is_delete` (không có `stage_id` và `target_vocab_ids`; liên kết qua `path_stages.passage_id` và `questions.passage_id`).

---

### PHÂN HỆ 5: KHO TỪ VỰNG & SỔ TAY CÁ NHÂN (4 BẢNG) · DB 28 Bảng

17. **`collections`**:
    * **Mục đích**: Bộ sưu tập từ vựng (Chuyên đề TOEIC, IELTS, Oxford 3000 hoặc do học viên tự tạo).
    * **Cột**: `id`, `user_id` (FK, nullable), `title`, `description`, `cover_image`, `skill_category`, `cefr_level`, `access_tier`, `grammar_notes` (Json), `is_system`, `is_public`, `is_delete`, `created_at`.
18. **`vocabularies`**:
    * **Mục đích**: Từ điển từ vựng chi tiết (Từ, loại từ, IPA, nghĩa tiếng Việt, câu ví dụ, audio phát âm và mảng cụm từ `collocations`).
    * **Cột**: `id`, `collection_id` (FK), `lesson_id` (FK $\rightarrow$ `foundation_lessons`, nullable), `word`, `pos` (VarChar), `ipa`, `meaning`, `image_url`, `audio_url`, `example_sentence`, `example_meaning`, `collocations` (Json?), `is_delete`.
19. **`user_saved_vocabularies`**:
    * **Mục đích**: Sổ tay từ vựng cá nhân (Học viên đánh dấu sao từ khó để ghi chú và ôn riêng).
    * **Cột**: `id`, `user_id` (FK), `vocabulary_id` (FK), `personal_note`, `created_at`.
20. **`vocabulary_tags`**:
    * **Mục đích**: Bảng tag phân loại từ vựng đa chiều (`#business`, `#travel`, `#daily_conversation`) giúp học viên lọc thông minh.
    * **Cột**: `id`, `vocabulary_id` (FK, nullable), `tag_name`, `slug`.

---

### PHÂN HỆ 6: NGÂN HÀNG ĐỀ THI & BÀI TẬP TƯƠNG TÁC (4 BẢNG) · DB 28 Bảng

21. **`questions`**:
    * **Mục đích**: Ngân hàng bài tập tương tác (Flashcard, Điền từ Cloze, Sắp xếp từ Scrambled Words bằng Framer Motion, Đọc hiểu) có trường `step_number` (1, 2, 3 của Unit).
    * **Cột**: `id`, `stage_id`, `passage_id`, `vocabulary_id`, `collection_id` (FK, nullable), `step_number`, `skill`, `toeic_part`, `cefr_level`, `grammar_point`, `vocabulary_tags` (Json), `audio_url`, `image_url`, `transcript`, `metadata` (Json), `is_reference`, `template_id` (FK tự tham chiếu), `access_tier`, `question_type` (Enum 20 giá trị), `question_text`, `options` (Json), `correct_answer`, `wrong_answers` (Json), `explanation`, `is_ai_generated`, `is_approved` (mặc định `true`), `is_delete`.
22. **`exams`**:
    * **Mục đích**: Bài thi kiểm tra tổng hợp hoặc bài test phân loại đầu vào (Placement Test).
    * **Cột**: `id`, `title`, `description`, `total_questions`, `duration_minutes`, `passing_score`, `time_limit_minutes`, `is_delete`.
23. **`exam_questions`**:
    * **Mục đích**: Bảng liên kết câu hỏi vào đề thi kèm thứ tự câu hỏi.
    * **Cột**: `id`, `exam_id` (FK), `question_id` (FK), `order_index`, `is_delete`.
24. **`writing_prompts`**:
    * **Mục đích**: Đề bài luyện viết câu / dịch câu có gợi ý để học viên rèn luyện phản xạ Output.
    * **Cột**: `id`, `stage_id` (FK), `collection_id` (FK), `title`, `level`, `toeic_part`, `image_url`, `access_tier`, `is_reference`, `prompt_text`, `target_keywords` (các từ bắt buộc phải dùng), `outline_hints`, `model_answer`, `min_words`, `max_words`, `is_delete`.

---

### PHÂN HỆ 7: TIẾN TRÌNH HỌC, SM-2 & VIDEO TƯƠNG TÁC (4 BẢNG) · DB 28 Bảng

25. **`user_path_progress`**:
    * **Mục đích**: Lưu tiến độ hoàn thành từng Unit trên lộ trình (`LOCKED`, `UNLOCKED`, `COMPLETED`).
    * **Cột**: `id`, `user_id` (FK), `stage_id` (FK), `is_completed`, `score`, `completed_at`.
26. **`user_vocabulary_progress`**:
    * **Mục đích**: Thuật toán Spaced Repetition (SM-2) tính toán chu kỳ ôn tập từ vựng khoa học.
    * **Cột**: `id`, `user_id` (FK), `vocabulary_id` (FK), `repetitions`, `interval_days`, `ease_factor`, `next_review_date` (Index), `status` (`learning`, `warning`, `mastered`, `expired`), `last_reviewed_at`.
27. **`quiz_sessions`** *(kèm `quiz_results` dạng JSON tích hợp hoặc quan hệ)*:
    * **Mục đích**: Phiên làm bài của học viên, lưu chi tiết câu trả lời và **`ai_feedback`** (nhận xét ngữ pháp của Gemini cho câu làm sai).
    * **Cột**: `id`, `user_id` (FK), `exam_id` (FK), `mode` (`normal`, `time_attack`), `session_type`, `started_at`, `ended_at`, `results_data` (Json), `is_delete`. Chi tiết từng câu nằm ở bảng riêng `quiz_results` (`session_id`, `vocabulary_id`, `question_id`, `user_answer`, `is_correct`, `sm2_score`, `response_time_ms`), không có cột `ai_feedback`.
28. **`interactive_videos`**:
    * **Mục đích**: Video bài giảng ngắn có phụ đề tương tác song ngữ (phụ đề lưu dạng Json `subtitles` hoặc timestamp) giúp học viên xem và bấm tra từ trực tiếp trên video.
    * **Cột**: `id`, `title`, `video_url`, `duration_s`, `level`, `category`, `subtitles_data` (Json), `is_delete`. Phụ đề theo dòng nằm ở bảng riêng `video_subtitles` (`video_id`, `start_time`, `end_time`, `text_en`, `text_vi`).

---

## TỔNG KẾT NĂNG LỰC HỆ THỐNG VỚI 28 BẢNG · DB 28 Bảng

1. **Quản trị Khách hàng & Phân quyền hoàn hảo (CRM & RBAC)**:
   * Có `admin_roles` và `admin_permissions` để phân rõ quyền cho từng vị trí nhân sự trong công ty.
   * Quản lý trạng thái học viên (`users`), lịch sử học tập (`user_streak_history`), mục tiêu ngày (`user_study_goals`).
2. **Quản trị Gói cước & Doanh thu chuẩn chỉnh**:
   * Quản lý gói cước linh hoạt (`subscription_plans`), vòng đời thuê bao (`user_subscriptions`), đơn hàng VietQR PayOS (`subscription_orders`), và đối soát ngân hàng (`payment_transactions`).
3. **Trải nghiệm Học tập Tối giản & Animation Framer Motion đỉnh cao**:
   * Lộ trình thanh lịch, bài đọc tương tác popover từ vựng, sắp xếp từ kéo thả bằng spring physics.
   * Sổ tay từ vựng cá nhân (`user_saved_vocabularies`) và video tương tác phụ đề (`interactive_videos`).
