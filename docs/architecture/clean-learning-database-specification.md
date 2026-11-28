---
id: architecture-clean-learning-database-specification
layer: 3-leaf
keywords: ["clean", "clean-learning-database-specification", "ai_prompt_templates", "collections", "exam_questions", "exams", "learning_paths", "password_resets", "path_stages", "path_topics", "questions", "quiz_results", "quiz_sessions", "reading_passages", "subscription_orders", "system_configurations", "user_path_progress", "user_streak_history", "user_vocabulary_progress", "users"]
related_code: []
ai_links: []
---

# THIẾT KẾ CƠ SỞ DỮ LIỆU TINH GỌN (LOẠI BỎ GAME HÓA - TẬP TRUNG HỌC TẬP THỰC THỤ)
**Định hướng sản phẩm:** Loại bỏ hoàn toàn cơ chế trừng phạt và yếu tố cày cuốc (Tim/Hearts, Thời gian hồi Tim, Công thức EXP phức tạp, Cửa hàng vật phẩm ảo, Đua Top giải đấu).  
**Triết lý mới:** Nền tảng học tập nghiêm túc, tập trung 100% vào **Vòng lặp sư phạm (Unit 3 bước: Từ vựng $\rightarrow$ Đọc ngữ cảnh $\rightarrow$ Viết/Ghép câu)**, **Ghi nhớ ngắt quãng SM-2**, và **Trợ lý AI Gemini**.

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (thiết kế lịch sử; mô hình học đã được thay thế bởi FEAT-TOEIC-002..010)
> - Quy tắc liên quan: BR-FND-02, BR-PAY-06, BR-ADP-01, BR-SYS-01
> - Chênh lệch với đặc tả: lấy Unit 3 bước và SM-2 làm lõi, trong khi đặc tả chia tab Nền tảng + 4 kỹ năng theo Part và ôn tập 3 mức (OQ-02); gói PRO "AI Tutor không giới hạn" trái BR-PAY-06 (OQ-06); không có sổ lỗi sai (BR-ADP-01)
> - Sai lệch với code: tiêu đề nói 18 bảng nhưng liệt kê 19 và mục 4 ghi 19; `schema.prisma` hiện có 36 model. Các cột sau không tồn tại: `users.last_active_date`, `users.is_deleted` (thực tế `is_delete`), `user_streak_history.activity_date/lessons_completed/words_reviewed` (thực tế `study_date`, `words_learned`, `study_time_seconds`), `learning_paths.level/is_published`, `path_stages.unit_number/stage_type`, `reading_passages.stage_id/content_text/target_vocab_ids`, `vocabularies.part_of_speech` (thực tế `pos`), `quiz_sessions.correct_count/total_questions`, `quiz_results.ai_feedback`. Luồng Unit 3 bước đã bị gỡ khỏi web (RoadmapView/LessonModal)
> - Điểm chờ chốt: OQ-02, OQ-06, OQ-19

---

## 1. CÁC TÍNH NĂNG VÀ BẢNG BỊ LOẠI BỎ HOÀN TOÀN · Clean DB 18 Bảng

| Thành Phần Bị Loại Bỏ | Lý Do Cắt Giảm | Lợi Ích Mang Lại |
| :--- | :--- | :--- |
| **Hệ thống Tim & Hồi Tim (`hearts`, worker hồi tim)** | Cơ chế "hết tim không được học" gây ức chế tâm lý cho người học nghiêm túc. | Học viên được tự do học và luyện tập không giới hạn số lần làm bài sai. |
| **Hệ thống EXP & Công thức tính điểm EXP** | Không cần cơ chế tính điểm cày cuốc phức tạp. | Thay thế bằng **Thước đo năng lực thực tế**: Tỷ lệ làm chủ từ vựng (Mastery %), số từ đã học, và điểm bài thi. |
| **Cửa hàng vật phẩm ảo (`shop_items`, `user_inventory`)** | Mua hồi tim, nhân đôi EXP, đóng băng streak là tính năng thừa khi bỏ game hóa. | Loại bỏ hoàn toàn 2 bảng DB, frontend nhẹ nhàng hơn. |
| **Giải đấu & Đua Top tuần (`weekly_leagues`)** | Gây áp lực ganh đua ảo thay vì chú trọng tiếp thu kiến thức. | Học viên tập trung vào tiến độ của chính mình. |
| **Nhiệm vụ hàng ngày cày cuốc (`quest_definitions`, `user_active_quests`)** | Cắt bỏ các nhiệm vụ dạng "Cày 50 EXP". | Giữ ứng dụng tối giản, không bị loãng nội dung. |

---

## 2. BỘ KHUNG CƠ SỞ DỮ LIỆU TINH GỌN HOÀN CHỈNH (18 BẢNG CỐT LÕI) · Clean DB 18 Bảng

Sau khi cắt bỏ toàn bộ các bảng game hóa thừa thãi, hệ thống được tinh gọn từ 26 bảng xuống còn **18 bảng chuẩn mực**, chia thành 5 phân hệ chuyên sâu:

| Phân Hệ | Số Lượng Bảng | Danh Sách Tên Bảng (Prisma Model) |
| :--- | :---: | :--- |
| **1. Cấu Hình Động & AI** | 2 | `system_configurations`, `ai_prompt_templates` |
| **2. Người Dùng & Xác Thực** | 3 | `users`, `password_resets`, `user_streak_history` |
| **3. Lộ Trình Học & Đọc Ngữ Cảnh** | 4 | `learning_paths`, `path_topics`, `path_stages`, `reading_passages` |
| **4. Kho Từ Vựng & Ngân Hàng Đề** | 5 | `collections`, `vocabularies`, `questions`, `exams`, `exam_questions` |
| **5. Tiến Trình Học, Viết, SM-2 & PayOS** | 4 | `user_path_progress`, `user_vocabulary_progress`, `quiz_sessions`, `quiz_results`, `subscription_orders` *(Gộp nhóm thanh toán)* |
| **TỔNG CỘNG** | **18** | **Cực kỳ tinh gọn, hiệu năng cao, tập trung 100% vào học tập** |

---

## 3. CHI TIẾT CẤU TRÚC & MỤC ĐÍCH 18 BẢNG CỐT LÕI · Clean DB 18 Bảng

### Phân Hệ 1: Cấu Hình Động & Gemini AI (2 Bảng - 100% Không Hardcode) · Clean DB 18 Bảng
1. **`system_configurations`**:
   * **Mục đích**: Quản lý các tham số vận hành không hardcode: Model AI mặc định (`gemini-2.5-flash`), ngưỡng đánh giá từ vựng thành thạo SM-2, thời gian làm bài thi mặc định...
   * **Cột**: `id`, `config_key` (Unique), `config_value`, `data_type`, `description`, `is_public`.
2. **`ai_prompt_templates`**:
   * **Mục đích**: Quản lý các mẫu prompt gửi cho Gemini (Prompt sinh bài đọc B1, Prompt sinh câu hỏi Cloze, Prompt phân tích lỗi sai ngữ pháp cho bài viết).
   * **Cột**: `id`, `prompt_code` (Unique), `system_prompt`, `template_body`, `temperature`, `model_name`.

---

### Phân Hệ 2: Người Dùng & Thói Quen Học Tập (3 Bảng) · Clean DB 18 Bảng
3. **`users`**:
   * **Mục đích**: Tài khoản học viên/quản trị viên. Đã bỏ `hearts` và `exp_points`.
   * **Cột**: `id`, `username`, `email`, `password_hash`, `role` (`USER`, `PRO_USER`, `ADMIN`), `current_streak`, `longest_streak`, `last_active_date`, `created_at`, `is_deleted`.
4. **`password_resets`**:
   * **Mục đích**: Lưu mã OTP 6 số xác thực khi đăng ký và khi quên mật khẩu (thời hạn 5 phút).
   * **Cột**: `id`, `email`, `otp`, `type` (`REGISTER`, `FORGOT_PASSWORD`), `expires_at`, `created_at`.
5. **`user_streak_history`**:
   * **Mục đích**: Lưu log ngày học để vẽ biểu đồ nhiệt (GitHub-style Streak Heatmap), tạo thói quen học đều đặn mỗi ngày (không dùng để đua top).
   * **Cột**: `id`, `user_id` (FK), `activity_date` (Date, Index), `lessons_completed`, `words_reviewed`.

---

### Phân Hệ 3: Lộ Trình Học & Đọc Hiểu Ngữ Cảnh (4 Bảng) · Clean DB 18 Bảng
6. **`learning_paths`**:
   * **Mục đích**: Lộ trình theo khung năng lực chuẩn quốc tế (CEFR A1 $\rightarrow$ C2).
   * **Cột**: `id`, `level` (`A1`, `A2`, `B1`, `B2`, `C1`, `C2`), `title`, `description`, `order_index`, `is_published`.
7. **`path_topics`**:
   * **Mục đích**: Các chủ đề ngữ cảnh giao tiếp trong Level (Ví dụ: Đời sống, Công sở, Du lịch).
   * **Cột**: `id`, `path_id` (FK), `title`, `description`, `order_index`.
8. **`path_stages`**:
   * **Mục đích**: Từng bài học Unit trên bản đồ lộ trình.
   * **Cột**: `id`, `topic_id` (FK), `title`, `unit_number`, `order_index`, `stage_type` (`VOCAB_READING_UNIT`, `VIDEO_LESSON`, `CHECKPOINT_EXAM`).
9. **`reading_passages`**:
   * **Mục đích**: Đoạn văn ngắn (40-80 từ) chứa các từ vựng mới của Unit, kèm file âm thanh phát âm mẫu.
   * **Cột**: `id`, `stage_id` (FK), `title`, `content_text` (TEXT), `audio_url`, `target_vocab_ids` (mảng ID từ vựng xuất hiện trong bài).

---

### Phân Hệ 4: Kho Từ Vựng & Ngân Hàng Câu Hỏi (5 Bảng) · Clean DB 18 Bảng
10. **`collections`**:
    * **Mục đích**: Các bộ sưu tập từ vựng (chuyên đề TOEIC, IELTS, Oxford 3000 hoặc do học viên tự tạo).
    * **Cột**: `id`, `user_id` (FK, nullable nếu là bộ hệ thống), `title`, `description`, `cover_image`, `is_system`.
11. **`vocabularies`**:
    * **Mục đích**: Từ điển từ vựng chi tiết.
    * **Cột**: `id`, `collection_id` (FK), `word`, `part_of_speech` (Enum: `noun`, `verb`, `adj`,...), `ipa`, `meaning`, `audio_url`, `example_sentence`, `example_meaning`, `collocations` (Json?).
12. **`questions`**:
    * **Mục đích**: Ngân hàng câu hỏi bài tập tương tác (Flashcard, Điền từ Cloze, Sắp xếp từ Scrambled, Đọc hiểu).
    * **Cột**: `id`, `stage_id` (FK, nullable), `passage_id` (FK, nullable), `vocabulary_id` (FK, nullable), `step_number` (1, 2, hoặc 3 của Unit), `question_type` (Enum), `question_text`, `options` (Json), `correct_answer`, `explanation`, `is_approved`.
13. **`exams`**:
    * **Mục đích**: Đề thi kiểm tra năng lực tổng hợp (Placement Test hoặc Kiểm tra cuối Level).
    * **Cột**: `id`, `title`, `description`, `duration_minutes`, `passing_score`, `total_questions`.
14. **`exam_questions`**:
    * **Mục đích**: Bảng liên kết câu hỏi vào đề thi.
    * **Cột**: `id`, `exam_id` (FK), `question_id` (FK), `order_index`.

---

### Phân Hệ 5: Tiến Trình Học, Thuật Toán SM-2 & Thanh Toán PayOS (5 Bảng) · Clean DB 18 Bảng
15. **`user_path_progress`**:
    * **Mục đích**: Lưu trạng thái hoàn thành từng Unit của học viên trên lộ trình (`LOCKED`, `UNLOCKED`, `COMPLETED`).
    * **Cột**: `id`, `user_id` (FK), `stage_id` (FK), `is_completed`, `score`, `completed_at`.
16. **`user_vocabulary_progress`**:
    * **Mục đích**: Thuật toán Spaced Repetition (SM-2) tính toán chu kỳ ghi nhớ từ vựng.
    * **Cột**: `id`, `user_id` (FK), `vocabulary_id` (FK), `repetitions`, `interval_days`, `ease_factor` (Float), `next_review_date` (Index), `status` (`learning`, `warning`, `mastered`, `expired`), `last_reviewed_at`.
17. **`quiz_sessions`**:
    * **Mục đích**: Phiên làm bài của học viên (Làm bài Unit, Ôn tập ngắt quãng hàng ngày, Làm bài thi).
    * **Cột**: `id`, `user_id` (FK), `session_type` (`UNIT_LESSON`, `SRS_DUE`, `EXAM`), `started_at`, `ended_at`, `correct_count`, `total_questions`.
18. **`quiz_results`**:
    * **Mục đích**: Lưu chi tiết câu trả lời từng câu, thời gian phản hồi và **`ai_feedback`** (nhận xét của Gemini giải thích lỗi ngữ pháp cho câu làm sai).
    * **Cột**: `id`, `session_id` (FK), `question_id` (FK), `user_answer`, `is_correct`, `response_time_ms`, `ai_feedback` (Json?).
19. **`subscription_orders`**:
    * **Mục đích**: Quản lý đơn hàng mua gói PRO (mở khóa full lộ trình, AI Tutor không giới hạn) thanh toán tự động qua VietQR PayOS.
    * **Cột**: `id`, `user_id` (FK), `order_code` (BigInt, Unique), `plan_type` (`MONTHLY`, `YEARLY`), `amount`, `status` (`PENDING`, `PAID`, `CANCELLED`), `payos_payment_link_id`, `created_at`, `paid_at`.

---

## 4. SO SÁNH SỰ TINH GỌN TRƯỚC VÀ SAU KHI BỎ GAME HÓA · Clean DB 18 Bảng

| Đặc Điểm | Hệ Thống Cũ (Game Hóa) | Hệ Thống Mới (Chuyên Sâu Học Tập) |
| :--- | :--- | :--- |
| **Trải nghiệm người học** | Bị giới hạn bởi số Tim; làm sai phải chờ hồi Tim hoặc nạp tiền; áp lực cày EXP đua top. | **Học thoải mái, không giới hạn số lần làm sai**; tập trung hoàn thành Unit và ghi nhớ từ vựng. |
| **Quy mô Database** | 26 - 42 Bảng (phân mảnh, nhiều quan hệ phụ) | **19 Bảng chuẩn mực** (sạch sẽ, tối ưu hiệu năng tối đa). |
| **Background Workers** | Cần Cron job hồi Tim mỗi 4h, Cron job tính hạng giải đấu mỗi đêm Chủ Nhật. | **Không cần worker phức tạp**; backend chạy cực êm và nhẹ. |
| **Giá trị cốt lõi** | Trò chơi học tập | **Công cụ học tập & luyện thi thực thụ (EdTech đúng nghĩa)** với sự hỗ trợ của Gemini AI. |
