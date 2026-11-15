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
   * **Cột**: `id`, `role_id` (FK $\rightarrow$ `admin_roles`, nullable), `username`, `email` (Unique), `password_hash`, `phone_number`, `avatar_url`, `status` (`ACTIVE`, `BANNED`, `SUSPENDED`), `current_streak`, `longest_streak`, `last_login_at`, `created_at`, `is_deleted`.
6. **`password_resets`**:
   * **Mục đích**: Quản lý OTP 6 số xác thực đăng ký tài khoản và quên mật khẩu (hạn 5 phút).
   * **Cột**: `id`, `email`, `otp`, `type` (`REGISTER`, `FORGOT_PASSWORD`), `expires_at`, `created_at`.
7. **`user_streak_history`**:
   * **Mục đích**: Log hoạt động từng ngày vẽ biểu đồ nhiệt (GitHub-style Heatmap) trên Profile học viên, ghi nhận thói quen học tập bền bỉ.
   * **Cột**: `id`, `user_id` (FK), `activity_date` (Date, Index), `lessons_completed`, `words_reviewed`.
8. **`user_study_goals`**:
   * **Mục đích**: Cấu hình mục tiêu học tập cá nhân của học viên (ví dụ: mục tiêu học 15 phút/ngày hoặc 10 từ mới/ngày) để hiển thị thanh tiến độ mượt mà.
   * **Cột**: `id`, `user_id` (FK, Unique), `target_minutes_daily`, `target_words_daily`, `reminder_time` (Time).

---

### PHÂN HỆ 3: THUÊ BAO (SUBSCRIPTIONS), GÓI CƯỚC & THANH TOÁN PAYOS (4 BẢNG) · DB 28 Bảng

Hoàn thiện trọn vẹn luồng thanh toán, kích hoạt gói cước và quản lý khách hàng trả phí.

9. **`subscription_plans`**:
   * **Mục đích**: Danh mục các gói thuê bao PRO (Metadata động, không hardcode giá tiền).
   * **Cột**: `id`, `plan_code` (Unique - `PRO_MONTHLY`, `PRO_YEARLY`, `PRO_LIFETIME`), `name`, `description`, `price_vnd`, `duration_days`, `is_featured`, `is_active`.
10. **`user_subscriptions`**:
    * **Mục đích**: Quản lý vòng đời gói thuê bao hiện tại của học viên (Thời hạn hiệu lực, trạng thái gia hạn).
    * **Cột**: `id`, `user_id` (FK, Unique), `plan_id` (FK $\rightarrow$ `subscription_plans`), `start_date`, `end_date`, `status` (`ACTIVE`, `EXPIRED`, `CANCELLED`), `created_at`.
11. **`subscription_orders`**:
    * **Mục đích**: Đơn hàng mua gói dịch vụ kết nối với VietQR PayOS.
    * **Cột**: `id`, `user_id` (FK), `plan_id` (FK), `order_code` (BigInt, Unique), `amount`, `status` (`PENDING`, `PAID`, `CANCELLED`, `REFUNDED`), `checkout_url`, `created_at`, `paid_at`.
12. **`payment_transactions`**:
    * **Mục đích**: Bảng đối soát tài chính chi tiết (Financial Reconciliation Log), lưu vết mã giao dịch ngân hàng từ PayOS Webhook (phục vụ Admin kiểm tra khiếu nại).
    * **Cột**: `id`, `order_id` (FK $\rightarrow$ `subscription_orders`), `transaction_reference`, `payment_method` (`PAYOS_VIETQR`), `bank_code`, `amount_received`, `webhook_signature`, `transacted_at`.

---

### PHÂN HỆ 4: LỘ TRÌNH HỌC & ĐỌC HIỂU NGỮ CẢNH (4 BẢNG) · DB 28 Bảng

13. **`learning_paths`**:
    * **Mục đích**: Cây lộ trình tổng thể theo khung chuẩn quốc tế CEFR (Level A1 $\rightarrow$ C2).
    * **Cột**: `id`, `level` (`A1`, `A2`, `B1`, `B2`, `C1`, `C2`), `title`, `description`, `order_index`, `is_published`.
14. **`path_topics`**:
    * **Mục đích**: Chủ đề ngữ cảnh bài học (Ăn uống, Du lịch, Công nghệ, Giao tiếp hàng ngày).
    * **Cột**: `id`, `path_id` (FK), `title`, `description`, `order_index`.
15. **`path_stages`**:
    * **Mục đích**: Từng bài học Unit trên bản đồ lộ trình (thanh lịch, mở khóa dần).
    * **Cột**: `id`, `topic_id` (FK), `title`, `unit_number`, `order_index`, `stage_type` (`VOCAB_READING_UNIT`, `VIDEO_LESSON`, `CHECKPOINT_EXAM`).
16. **`reading_passages`**:
    * **Mục đích**: Đoạn văn ngắn B1 của Unit kèm file âm thanh phát âm mẫu và mảng ID từ vựng liên quan (`target_vocab_ids`).
    * **Cột**: `id`, `stage_id` (FK), `title`, `content_text` (TEXT), `audio_url`, `target_vocab_ids` (mảng ID từ vựng).

---

### PHÂN HỆ 5: KHO TỪ VỰNG & SỔ TAY CÁ NHÂN (4 BẢNG) · DB 28 Bảng

17. **`collections`**:
    * **Mục đích**: Bộ sưu tập từ vựng (Chuyên đề TOEIC, IELTS, Oxford 3000 hoặc do học viên tự tạo).
    * **Cột**: `id`, `user_id` (FK, nullable), `title`, `description`, `cover_image`, `is_system`, `is_public`.
18. **`vocabularies`**:
    * **Mục đích**: Từ điển từ vựng chi tiết (Từ, loại từ, IPA, nghĩa tiếng Việt, câu ví dụ, audio phát âm và mảng cụm từ `collocations`).
    * **Cột**: `id`, `collection_id` (FK), `word`, `part_of_speech` (Enum), `ipa`, `meaning`, `audio_url`, `example_sentence`, `example_meaning`, `collocations` (Json?).
19. **`user_saved_vocabularies`**:
    * **Mục đích**: Sổ tay từ vựng cá nhân (Học viên đánh dấu sao từ khó để ghi chú và ôn riêng).
    * **Cột**: `id`, `user_id` (FK), `vocabulary_id` (FK), `personal_note`, `created_at`.
20. **`vocabulary_tags`**:
    * **Mục đích**: Bảng tag phân loại từ vựng đa chiều (`#business`, `#travel`, `#daily_conversation`) giúp học viên lọc thông minh.
    * **Cột**: `id`, `tag_name`, `slug`.

---

### PHÂN HỆ 6: NGÂN HÀNG ĐỀ THI & BÀI TẬP TƯƠNG TÁC (4 BẢNG) · DB 28 Bảng

21. **`questions`**:
    * **Mục đích**: Ngân hàng bài tập tương tác (Flashcard, Điền từ Cloze, Sắp xếp từ Scrambled Words bằng Framer Motion, Đọc hiểu) có trường `step_number` (1, 2, 3 của Unit).
    * **Cột**: `id`, `stage_id` (FK, nullable), `passage_id` (FK, nullable), `vocabulary_id` (FK, nullable), `step_number`, `question_type` (Enum), `question_text`, `options` (Json), `correct_answer`, `explanation`, `is_approved`.
22. **`exams`**:
    * **Mục đích**: Bài thi kiểm tra tổng hợp hoặc bài test phân loại đầu vào (Placement Test).
    * **Cột**: `id`, `title`, `description`, `duration_minutes`, `passing_score`, `total_questions`.
23. **`exam_questions`**:
    * **Mục đích**: Bảng liên kết câu hỏi vào đề thi kèm thứ tự câu hỏi.
    * **Cột**: `id`, `exam_id` (FK), `question_id` (FK), `order_index`.
24. **`writing_prompts`**:
    * **Mục đích**: Đề bài luyện viết câu / dịch câu có gợi ý để học viên rèn luyện phản xạ Output.
    * **Cột**: `id`, `stage_id` (FK), `prompt_text`, `target_keywords` (các từ bắt buộc phải dùng), `model_answer`.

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
    * **Cột**: `id`, `user_id` (FK), `session_type`, `started_at`, `ended_at`, `results_data` (Json: danh sách câu hỏi, câu trả lời, đúng/sai, AI feedback).
28. **`interactive_videos`**:
    * **Mục đích**: Video bài giảng ngắn có phụ đề tương tác song ngữ (phụ đề lưu dạng Json `subtitles` hoặc timestamp) giúp học viên xem và bấm tra từ trực tiếp trên video.
    * **Cột**: `id`, `title`, `video_url`, `duration_s`, `subtitles_data` (Json: danh sách start/end time và text Anh - Việt).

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
