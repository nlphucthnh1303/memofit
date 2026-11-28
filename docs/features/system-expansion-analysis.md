---
id: features-system-expansion-analysis
layer: 2-spoke
keywords: ["expansion", "analysis", "system-expansion-analysis", "questions", "reading_passages", "users", "vocabularies", "writing_submissions"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# PHÂN TÍCH MỞ RỘNG TÍNH NĂNG TOÀN DIỆN (DATABASE -> BACKEND -> WEB -> ADMIN)

Tài liệu này liệt kê và giải thích chi tiết các tính năng có thể mở rộng cho toàn bộ hệ sinh thái Memofit, phân bổ từ tầng Cơ sở dữ liệu (Database), API Backend, Ứng dụng Học viên (memofit-web) đến Cổng Quản trị (memofit-admin).

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (danh sách ý tưởng lịch sử: Tim, Gems, cửa hàng, nhiệm vụ, giải đấu, kết bạn, chatbot nhập vai; game hóa đã bị loại bỏ theo `clean-learning-database-specification.md`)
> - Quy tắc liên quan: BR-TUT-04, BR-LIM-02, BR-ONB-04, BR-RDG-06
> - Chênh lệch với đặc tả: chatbot nhập vai tự do (2.3) trái BR-TUT-04 (trợ giảng khóa ngữ cảnh); "AI Tự động tạo Unit" để Admin lưu thẳng (4.1) phải qua bước Bản nháp và duyệt (BR-ADM-07..09, BR-LIM-02); thi xếp lớp thuộc OQ-19. Một số ý tưởng đã có BR tương ứng: tra và lưu từ trên bài đọc (BR-RDG-06), biểu đồ điểm yếu kỹ năng (BR-ONB-04)
> - Sai lệch với code: chỉ `writing_submissions` và `reading_passages` đã được hiện thực (cột khác đề xuất); không có bảng/endpoint game hóa, xã hội, `/api/ai/roleplay-chat`, `/api/analytics/skill-radar`; `schema.prisma` có 36 model
> - Điểm chờ chốt: OQ-19

---

## 1. MỞ RỘNG TẦNG CƠ SỞ DỮ LIỆU (DATABASE SCHEMA EXTENSIONS) · Expansion Analysis

Để đáp ứng các tính năng học tập, xã hội hóa và quản lý chuyên sâu, cần bổ sung các bảng và trường sau vào Prisma schema:

### 1.1. Bảng `user_streaks` & `streak_freezes` (Bảo vệ chuỗi học) · Expansion Analysis
* **Mục đích**: Hiện tại `users` chỉ có `current_streak` và `longest_streak`. Cần bảng lưu lịch sử học từng ngày để vẽ biểu đồ Heatmap (như GitHub) và quản lý vật phẩm "Băng đóng băng Streak" (Streak Freeze).
* **Trường dữ liệu**: `user_id`, `activity_date`, `xp_earned`, `lessons_completed`. Bảng `streak_freezes`: `user_id`, `available_count`, `used_at`.

### 1.2. Bảng `leagues` & `leaderboards` (Giải đấu hàng tuần) · Expansion Analysis
* **Mục đích**: Thay vì bảng xếp hạng tĩnh, chia người học thành các hạng giải đấu (Đồng, Bạc, Vàng, Kim Cương). Top 10 thăng hạng, bottom 5 xuống hạng vào 23:59 Chủ Nhật.
* **Trường dữ liệu**: `league_id`, `name`, `tier_level`, `start_date`, `end_date`. Bảng `user_leagues`: `user_id`, `league_id`, `weekly_xp`, `rank`.

### 1.3. Bảng `quests` & `user_quests` (Nhiệm vụ hàng ngày & thành tựu) · Expansion Analysis
* **Mục đích**: Giữ chân người học qua nhiệm vụ ngắn (Daily Quests) và Huy hiệu thành tựu (Badges/Achievements).
* **Trường dữ liệu**:
  * `quests`: `id`, `title`, `description`, `type` (daily/achievement), `target_count` (vd: học 20 từ, đạt 50 XP, giữ streak 7 ngày), `reward_xp`, `reward_gems`.
  * `user_quests`: `user_id`, `quest_id`, `current_progress`, `is_claimed`, `completed_at`.

### 1.4. Bảng `shop_items` & `user_inventory` (Cửa hàng vật phẩm & Tiền tệ ảo Gems/Gems) · Expansion Analysis
* **Mục đích**: Học viên kiếm Đá quý (Gems/Lingots) khi học xong bài để mua vật phẩm: Hồi Tim, Đóng băng Streak, Trang phục Mascot, Mở khóa bài học đặc biệt.
* **Trường dữ liệu**:
  * `shop_items`: `id`, `name`, `code` (`STREAK_FREEZE`, `FULL_HEART_REFILL`, `DOUBLE_XP_POTION`), `price_gems`, `icon_url`.
  * `user_inventory`: `user_id`, `item_id`, `quantity`.

### 1.5. Bảng `reading_passages` & `reading_questions` (Phân hệ bài đọc chuyên sâu) · Expansion Analysis
* **Mục đích**: Tách riêng văn bản đọc hiểu thay vì nhét chung vào chuỗi JSON của `questions`.
* **Trường dữ liệu**: `id`, `stage_id`, `title`, `content_text`, `audio_url`, `difficulty_level`, `target_vocab_ids` (mảng ID từ vựng xuất hiện trong bài). Bảng câu hỏi đọc hiểu: `passage_id`, `question_text`, `options`, `correct_answer`, `explanation`.

### 1.6. Bảng `writing_submissions` & `ai_feedbacks` (Lịch sử chấm bài viết bằng AI) · Expansion Analysis
* **Mục đích**: Lưu lại bài viết câu hoặc đoạn văn của học viên cùng lời nhận xét chi tiết của Gemini để học viên xem lại tiến bộ theo thời gian.
* **Trường dữ liệu**: `id`, `user_id`, `prompt_id`, `user_text`, `is_passed`, `score`, `ai_grammar_analysis` (JSON chỉ ra từ sai, cách sửa, điểm số), `created_at`.

### 1.7. Bảng `friendships` & `user_follows` (Tương tác bạn bè) · Expansion Analysis
* **Mục đích**: Kết nối bạn bè, theo dõi tiến độ của nhau, chúc mừng khi bạn bè đạt cột mốc Streak (Kudos/High Five).
* **Trường dữ liệu**: `follower_id`, `following_id`, `created_at`.

---

## 2. MỞ RỘNG TẦNG BACKEND & API (`memofit-api`) · Expansion Analysis

### 2.1. Phân hệ Gamification & Economy API · Expansion Analysis
* **API Hồi Tim theo thời gian thực (Heart Refill Cron/Worker)**:
  * Tự động hồi 1 Tim sau mỗi 4 tiếng (hoặc học bài thực hành để hồi Tim miễn phí).
  * API mua Tim bằng Gems: `POST /api/shop/buy-heart`.
* **API Nhiệm vụ hàng ngày (Daily Quests Engine)**:
  * `GET /api/quests/daily`: Lấy danh sách nhiệm vụ trong ngày và tiến độ hiện tại.
  * `POST /api/quests/:id/claim`: Nhận thưởng khi hoàn thành nhiệm vụ.
* **API Đua Top & Giải đấu (Weekly League Engine)**:
  * `GET /api/leaderboard/current-league`: Lấy bảng xếp hạng 30 người trong cùng cụm đấu tuần.
  * Cron job tự động tổng kết giải đấu vào đêm Chủ Nhật và phân bổ phần thưởng.

### 2.2. Phân hệ Bài học & Đánh giá Năng lực (Assessment & Placement Test) · Expansion Analysis
* **API Kiểm tra trình độ đầu vào (Placement Test Engine)**:
  * Cho học viên mới làm bài test nhanh 15-20 câu đa dạng kỹ năng.
  * Thuật toán tự động xếp lớp: Nếu đạt điểm tương đương A2, tự động mở khóa các Unit thuộc Level A1 và đưa thẳng vào Level A2.
* **API Sổ tay từ vựng cá nhân & Bookmark (Personal Lexicon API)**:
  * `POST /api/vocabularies/:id/bookmark`: Đánh dấu từ khó để ôn riêng.
  * `GET /api/vocabularies/my-notebook`: Tra cứu danh sách từ đã học, lọc theo mức độ nhớ (`warning`, `mastered`).

### 2.3. Phân hệ Gemini AI Nâng Cao · Expansion Analysis
* **API Gia sư giải thích lỗi sai ngữ pháp (Grammar Error Analysis)**:
  * `POST /api/ai/analyze-sentence`: Nhận câu trả lời của user và đáp án chuẩn, Gemini trả về:
    * Lỗi sai cụ thể (thì, giới từ, trật tự từ, chính tả).
    * Câu sửa đề xuất.
    * Giải thích ngắn gọn dễ hiểu bằng tiếng Việt.
* **API Trợ lý hội thoại theo tình huống (Scenario Roleplay Chatbot)**:
  * `POST /api/ai/roleplay-chat`: Chat tương tác đóng vai theo Unit (ví dụ: Gọi món ở nhà hàng, hỏi đường sân bay). Gemini phản hồi và sửa câu trực tiếp nếu học viên gõ sai cấu trúc.
* **API Tự động tạo bài tập từ file PDF / Văn bản tự do (Smart Content Ingestion)**:
  * Admin tải lên một đoạn văn hoặc bài báo tiếng Anh, Gemini tự bóc tách danh sách từ mới (B1/B2), sinh nghĩa tiếng Việt, IPA, câu trích dẫn và 5 câu hỏi trắc nghiệm tương ứng.

### 2.4. Phân hệ Báo cáo & Thống kê cá nhân hóa (Analytics API) · Expansion Analysis
* `GET /api/analytics/learning-activity`: Dữ liệu biểu đồ nhiệt Streak (Heatmap) 365 ngày qua.
* `GET /api/analytics/skill-radar`: Biểu đồ radar đánh giá độ mạnh/yếu theo từng kỹ năng: Từ vựng, Ngữ pháp, Đọc hiểu, Tốc độ phản xạ.

---

## 3. MỞ RỘNG TẦNG HỌC VIÊN (`memofit-web`) · Expansion Analysis

### 3.1. Trải nghiệm Học tập & Tương tác bài tập · Expansion Analysis
* **Bài kiểm tra phân loại đầu vào (Placement Test UI)**: Màn hình chào mừng cho học viên mới kiểm tra trình độ để nhảy cóc chặng, không bị bắt học lại từ đầu.
* **Mini Reading Passage với từ điển tra cứu nhanh (Interactive Reading UI)**:
  * Đọc đoạn văn với font chữ to rõ, căn chỉnh đẹp.
  * Bấm vào bất kỳ từ nào trong bài để hiển thị tooltip: Nghĩa tiếng Việt, phiên âm, nút bấm phát âm.
* **Cơ chế Luyện tập hồi Tim (Practice to Earn Hearts)**:
  * Khi hết 5 Tim, học viên không bắt buộc phải nạp tiền; có thể chọn làm bài ôn tập từ cũ (Practice Session) để hồi lại từng Tim một.
* **Sổ tay từ vựng & Tra cứu nhanh (Personal Notebook Page)**:
  * Giao diện tra cứu danh sách toàn bộ từ đã từng gặp.
  * Bộ lọc: Từ đã thành thạo, từ hay quên (yếu), từ đã lưu đánh dấu sao.
  * Nút "Ôn tập ngay các từ yếu".

### 3.2. Động lực học & Gamification trực quan · Expansion Analysis
* **Cửa hàng vật phẩm ảo (In-App Gem Shop)**:
  * Dùng Đá quý kiếm được để đổi: Đóng băng chuỗi (Streak Freeze), Bình nhân đôi EXP (Double XP Boost), Hồi đầy Tim lập tức.
* **Màn hình Giải đấu hàng tuần (Weekly League Leaderboard)**:
  * Hiển thị bảng xếp hạng trực tiếp dạng danh sách 30 người.
  * Vùng xanh (Thăng hạng), Vùng vàng (Trụ hạng), Vùng đỏ (Rớt hạng).
  * Đếm ngược thời gian còn lại của tuần đấu.
* **Bảng Nhiệm vụ hàng ngày & Thành tựu (Daily Quests & Badges Pop-up)**:
  * Thanh tiến độ nhiệm vụ (ví dụ: "Đạt 30 EXP: 20/30", "Học hoàn hảo 1 Unit không sai câu nào: 0/1").
  * Kho huy hiệu thành tựu (Học viên chăm chỉ, Thợ săn từ vựng, Chuỗi lửa 30 ngày).
* **Biểu đồ nhiệt hoạt động (GitHub-style Streak Heatmap)**:
  * Hiển thị trên trang cá nhân các ô vuông màu xanh thể hiện cường độ học tập từng ngày trong năm.

### 3.3. Tương tác Xã hội (Social Features) · Expansion Analysis
* **Tìm kiếm & Kết bạn (Friends Feed)**: Tìm bạn bè qua username/email.
* **Bảng tin hoạt động của bạn bè**: Xem thông báo bạn bè vừa hoàn thành chặng học mới, gửi nút "Chúc mừng" (+5 EXP khích lệ).

---

## 4. MỞ RỘNG TẦNG QUẢN TRỊ (`memofit-admin`) · Expansion Analysis

### 4.1. Công cụ Soạn thảo Nội dung & Nhập liệu thông minh (Smart Content Authoring) · Expansion Analysis
* **Bộ biên tập Unit trực quan (Visual Unit Builder)**:
  * Kéo thả sắp xếp cấu trúc 3 bước của Unit.
  * Nhập đoạn văn đọc hiểu (Reading Passage), bôi đen từ khóa để tự động liên kết với kho `vocabularies`.
* **Studio Soạn bài tự động với Gemini AI (AI Assistant Studio)**:
  * Nhập văn bản thô hoặc chủ đề (ví dụ: "Chủ đề Môi trường mức độ B2").
  * Bấm nút "AI Tự động tạo Unit": AI tự sinh ra 5 từ vựng, 1 bài đọc ngắn, 3 câu hỏi trắc nghiệm, 2 bài tập sắp xếp từ.
  * Admin chỉ cần chỉnh sửa nhẹ và bấm "Lưu vào hệ thống".
* **Nhập/Xuất dữ liệu Excel/CSV (Bulk Vocabulary Import/Export)**:
  * Tải file mẫu Excel, điền hàng trăm từ vựng kèm nghĩa/ví dụ, tải lên hệ thống tự động kiểm tra trùng lặp và lưu vào DB.

### 4.2. Quản lý Nhiệm vụ, Cửa hàng & Sự kiện (Operations & Economy Management) · Expansion Analysis
* **Quản trị Nhiệm vụ & Sự kiện (Quests & Events CMS)**:
  * Tạo nhiệm vụ sự kiện đặc biệt (ví dụ: Sự kiện Tết, Sự kiện Hè nhân đôi EXP).
  * Thiết lập phần thưởng Đá quý và EXP.
* **Quản lý Cửa hàng vật phẩm (Shop Items Manager)**:
  * Thêm/sửa giá đá quý các vật phẩm, kích hoạt hoặc ẩn vật phẩm trong shop.

### 4.3. Quản lý Đánh giá & Phản hồi Viết (Writing Feedback Moderation) · Expansion Analysis
* **Danh sách bài viết học viên**: Xem các câu dịch hoặc đoạn văn học viên gửi lên.
* **Duyệt phản hồi AI**: Xem AI đã chấm bài học viên thế nào, có thể chỉnh sửa lại phản hồi của AI nếu thấy chưa chuẩn xác để cải thiện dữ liệu fine-tune sau này.

### 4.4. Thống kê & Phân tích chuyên sâu (Advanced Analytics & Reporting) · Expansion Analysis
* **Báo cáo Retention & Dropout Rate**:
  * Thống kê học viên dừng học ở chặng nào nhiều nhất (Chặng quá khó cần giảm tải).
  * Tỷ lệ học viên quay lại sau 1 ngày, 7 ngày, 30 ngày (Day 1, Day 7, Day 30 Retention).
* **Phân tích Doanh thu chi tiết (Revenue Analytics)**:
  * Biểu đồ doanh thu PayOS theo ngày, tuần, tháng.
  * Tỷ lệ chuyển đổi từ học viên miễn phí (Free) sang gói trả phí (Pro).
* **Báo cáo Từ vựng khó nhất hệ thống (Hardest Vocabulary Insights)**:
  * Thống kê top 50 từ vựng có tỷ lệ trả lời sai cao nhất trong toàn bộ hệ thống để giáo viên điều chỉnh bài giảng.

---

## 5. BẢNG TỔNG HỢP LỘ TRÌNH TRIỂN KHAI THEO GIAI ĐOẠN · Expansion Analysis

| Giai đoạn | Trọng tâm tính năng | Mục tiêu chính |
| :--- | :--- | :--- |
| **Pha 1 (Cốt lõi Học tập)** | Unit 3 bước, Mini Reading Passage, Sắp xếp từ (Framer Motion), SM-2 cơ bản | Hoàn thiện trải nghiệm học cốt lõi không lỗi |
| **Pha 2 (Động lực & Game hóa)** | Hệ thống Tim & hồi Tim, Cửa hàng Gems, Nhiệm vụ hàng ngày, Streak Heatmap | Giữ chân người học hàng ngày (Retention) |
| **Pha 3 (Cộng đồng & Xã hội)** | Giải đấu hàng tuần (Leagues), Kết bạn, Bảng xếp hạng 30 người | Tăng tính cạnh tranh và lan tỏa sản phẩm |
| **Pha 4 (AI Toàn diện & CMS Thông minh)**| Gemini sinh bài tự động cho Admin, AI sửa lỗi ngữ pháp bài viết, Test đầu vào | Tối ưu hóa vận hành và cá nhân hóa trải nghiệm học |

---

## Smart Links · Expansion Analysis

- Phân tích lịch sử rút gọn 42 → 26 bảng, gộp bảng lookup thành ENUM/cấu hình ([AUTO-SKIP] [[architecture/database-optimization-analysis|database-optimization-analysis]]).
- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
