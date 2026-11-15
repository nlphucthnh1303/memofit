# TÀI LIỆU THIẾT KẾ KIẾN TRÚC HỆ THỐNG PHẦN MỀM HỌC ĐA NGỮ
**Phân hệ chuyên sâu:** Kỹ năng Đọc (Reading & Vocabulary) và Viết (Writing & Grammar)  
**Mục tiêu:** Đề tài tiểu luận / Đồ án tốt nghiệp CNTT (Thời gian thực thi: ~4 - 6 tuần)

---

## 1. TỔNG QUAN HỆ THỐNG & ĐỊNH HƯỚNG PHẠM VI (SCOPE)

### 1.1. Phạm vi cốt lõi (Scoping)
* **Tập trung (In-Scope):**
  * Kỹ năng **Đọc (Reading/Vocab)**: Tiếp nhận dữ liệu (Input) qua từ vựng ngữ cảnh, câu đọc hiểu và văn bản ngắn.
  * Kỹ năng **Viết (Writing/Grammar)**: Sản xuất ngôn ngữ (Output) qua bài tập ngữ pháp, cấu trúc câu, sắp xếp và hoàn thiện câu.
  * Hệ thống học đa ngôn ngữ (English, Japanese, Chinese,...) dùng chung một schema kiến trúc.
  * Theo dõi tiến độ học tập (Progress Tracking) và chu kỳ ghi nhớ từ vựng (Spaced Repetition).
* **Loại bỏ (Out-of-Scope) để bảo đảm tiến độ tiểu luận:**
  * Kỹ năng **Nghe - Nói (Shadowing, STT, TTS, Pronunciation Scoring)**: Cắt giảm hoàn toàn để tránh rủi ro hạ tầng streaming âm thanh, chi phí API nhận diện giọng nói và độ phức tạp debug.

### 1.2. Triết lý sư phạm (Pedagogical Loop: Input $\rightarrow$ Output)
Hệ thống không tách rời Đọc và Viết thành hai phân hệ độc lập mà kết nối chúng thành vòng lặp khép kín trong từng bài học:
1. **Nạp (Input - Reading):** Người học tiếp xúc từ vựng mới, hiểu ngữ cảnh và cấu trúc câu trong bài đọc mẫu.
2. **Hóa giải & Củng cố (Processing):** Kiểm tra khả năng nhận diện từ và nghĩa thông qua tương tác nhanh.
3. **Sản xuất (Output - Writing):** Dùng chính các từ và cấu trúc vừa học ở bài Đọc để tự tay xây dựng câu văn hoàn chỉnh.

---

## 2. KIẾN TRÚC PHÂN CẤP LỘ TRÌNH HỌC (CURRICULUM HIERARCHY)

Cấu trúc nội dung được tổ chức theo mô hình phân cấp 4 tầng:

```text
Level (Khung năng lực: A1 -> C2)
  └── Topic (Chủ đề ngữ cảnh: 10 - 15 Topics/Level)
        └── Unit (Đơn vị bài học: 3 - 5 Units/Topic)
              └── Lesson Steps (3 bước: Vocab -> Reading Context -> Writing Application)
```

### 2.1. Chi tiết các cấp bậc

| Cấp bậc | Ý nghĩa & Quy chuẩn | Ví dụ minh họa |
| :--- | :--- | :--- |
| **Level** | Chuẩn hóa theo khung CEFR quốc tế (A1, A2, B1, B2, C1, C2). Các ngôn ngữ khác map tương đương (JLPT N5-N1, HSK 1-6). | `Level A1 - Beginner` |
| **Topic** | Nhóm chủ đề giao tiếp/ngữ cảnh thực tế (Mỗi level có 10–15 topics). | `Topic: Food & Daily Dining` |
| **Unit** | Tình huống cụ thể trong chủ đề (Mỗi topic gồm 3–5 units; từ 10–15 phút/unit). | `Unit 1: At the Grocery Store`<br>`Unit 2: Cooking at Home`<br>`Unit 3: Ordering at a Restaurant` |
| **Lesson Steps** | Các pha học tập tuần tự bên trong mỗi Unit. | `Step 1: Vocab` $\rightarrow$ `Step 2: Context` $\rightarrow$ `Step 3: Writing` |

### 2.2. Chiến lược nạp dữ liệu (Seeding Strategy) cho Đồ án 1 tháng
Để tránh "bẫy nội dung" (mất quá nhiều thời gian biên soạn bài học thay vì lập trình hệ thống):
* **Kiến trúc hệ thống:** Hỗ trợ đầy đủ các Level từ A1 đến C2.
* **Dữ liệu demo thực tế (Seed Data):**
  * Nạp hoàn chỉnh **1 Level mẫu** (khuyến nghị **A1** hoặc **A2**).
  * Trong Level này, nạp **1 đến 2 Topics**.
  * Mỗi Topic nạp đủ **3 Units**.
  * Các Level/Topic còn lại: Khởi tạo dữ liệu tiêu đề và gán cờ `is_locked = true` (Khóa, mở khóa khi hoàn thành level trước).

---

## 3. THIẾT KẾ CÁC DẠNG BÀI TẬP (EXERCISE SYSTEM)

### 3.1. Phân hệ Đọc & Từ vựng (Reading & Vocabulary)

#### Dạng 1: Flashcard tương tác đa ngữ cảnh (Contextual Flashcard)
* **Mục tiêu:** Nhận diện mặt chữ, ngữ nghĩa, từ loại.
* **Cấu trúc dữ liệu hiển thị:**
  * Mặt trước: Từ mới, phiên âm (IPA/Pinyin), từ loại (noun/verb/adj).
  * Mặt sau: Định nghĩa ngữ cảnh, 1-2 câu ví dụ thực tế có bôi đậm từ khóa.
* **Cơ chế:** Nút tự đánh giá ghi nhớ (Easy / Good / Hard) làm đầu vào cho thuật toán ôn tập ngắt quãng (SRS).

#### Dạng 2: Chọn từ điền vào chỗ trống (Contextual Cloze Test)
* **Mục tiêu:** Đánh giá hiểu biết về cách dùng từ và họ từ (Word family/Collocation).
* **Cấu trúc:** Một câu ngắn có khuyết 1 từ. Kèm 4 lựa chọn (Distractors).
* **Ví dụ:**
  * *Câu hỏi:* `The chef uses fresh ______ to prepare the soup.`
  * *Lựa chọn:* A. ingredients | B. appliances | C. decisions | D. instruments
  * *Đáp án:* A

#### Dạng 3: Ghép cặp tương tác (Collocation / Synonym Matching)
* **Mục tiêu:** Xây dựng phản xạ cụm từ đi liền với nhau.
* **Cơ chế:** Hai cột thẻ từ, người học nhấn chọn 2 thẻ tương ứng để triệt tiêu cặp hợp lệ (ví dụ: `make` ghép với `a reservation`, `fast` ghép với `food`).

#### Dạng 4: Đọc hiểu văn bản ngắn (Mini Reading Passage)
* **Mục tiêu:** Rèn luyện năng lực đọc văn cảnh hoàn chỉnh.
* **Cấu trúc:** 1 đoạn văn từ 40–80 từ chứa các từ vựng đã học trong Unit, kèm 1–2 câu hỏi trắc nghiệm nội dung (True/False hoặc trắc nghiệm 4 đáp án).

---

### 3.2. Phân hệ Viết & Cấu trúc câu (Writing & Grammar)

Nhằm tối ưu cho việc chấm điểm tự động (Deterministic Validation) mà không cần phụ thuộc vào AI bên ngoài phức tạp:

#### Dạng 1: Sắp xếp từ xáo trộn thành câu (Scrambled Words)
* **Mục tiêu:** Nắm vững trật tự từ cơ bản ($S + V + O$, vị trí trạng từ chỉ tần suất, cụm tính từ).
* **Cơ chế:** Người học kéo-thả hoặc nhấp chọn các khối từ (word tokens) theo đúng trật tự cú pháp.
* **Thuật toán chấm:** So sánh chuỗi hoặc mảng chỉ số: `user_tokens.join(' ') === correct_sentence`.

#### Dạng 2: Nối câu & Mệnh đề (Clause Linking)
* **Mục tiêu:** Luyện câu điều kiện, câu phức, mệnh đề quan hệ.
* **Cơ chế:** Cung cấp 2 vế câu đơn và 1 liên từ chỉ định (e.g., *because, although, if, which*), người học chọn hoặc hoàn thiện liên kết giữa các mệnh đề.

#### Dạng 3: Dịch / Tạo câu có gợi ý (Cued Guided Writing)
* **Mục tiêu:** Kích hoạt từ vựng chủ động (Active Vocabulary).
* **Cơ chế:** Đưa ra câu tiếng mẹ đẻ kèm từ gợi ý bắt buộc phải xuất hiện trong câu trả lời.
  * *Prompt:* "Nếu trời mưa, chúng tôi sẽ ở nhà." (Từ bắt buộc: `If`, `stay`)
* **Thuật toán chấm:** Chuẩn hóa chuỗi (Lowercase, Trim whitespace, Bỏ dấu chấm câu thừa) và so khớp danh sách Regex / đáp án tương đương (`accepted_answers[]`).

---

## 4. QUY TRÌNH HỌC CHUẨN CỦA MỘT UNIT (UNIT FLOW)

Một Unit được thiết kế gọn gàng, hoàn thành trong 10-15 phút theo 3 bước tuần tự:

```text
[BƯỚC 1: ĐỌC - TỪ VỰNG]
  ├── Học 5 - 7 Flashcard tương tác
  └── Làm 1 bài tập Cloze test hoặc Matching để kiểm tra nhanh
          │
          ▼
[BƯỚC 2: ĐỌC - NGỮ CẢNH]
  ├── Đọc 1 đoạn văn ngắn (3 - 5 câu chứa các từ vựng ở Bước 1)
  └── Trả lời 1 - 2 câu hỏi trắc nghiệm đọc hiểu
          │
          ▼
[BƯỚC 3: VIẾT - ỨNG DỤNG]
  ├── 2 bài tập Sắp xếp từ (Scrambled Words) củng cố ngữ pháp
  └── 1 bài Dịch câu/Viết câu có gợi ý sử dụng từ vựng & cấu trúc vừa học
          │
          ▼
[KẾT QUẢ & CẬP NHẬT TIẾN ĐỘ]
  └── Ghi nhận điểm số, cập nhật thanh tiến trình Unit, nạp từ vào kho SRS
```

---

## 5. THIẾT KẾ CƠ SỞ DỮ LIỆU GỢI Ý (DATABASE SCHEMA)

Sử dụng cơ sở dữ liệu quan hệ (PostgreSQL / MySQL) được chuẩn hóa:

```sql
-- 1. Quản lý Ngôn ngữ
CREATE TABLE languages (
    id VARCHAR(10) PRIMARY KEY, -- 'en', 'ja', 'zh',...
    name VARCHAR(50) NOT NULL
);

-- 2. Khung Level (A1 -> C2)
CREATE TABLE levels (
    id SERIAL PRIMARY KEY,
    language_id VARCHAR(10) REFERENCES languages(id) ON DELETE CASCADE,
    code VARCHAR(10) NOT NULL, -- 'A1', 'A2', 'B1',...
    title VARCHAR(100) NOT NULL,
    order_index INT NOT NULL
);

-- 3. Quản lý Chủ đề (Topics)
CREATE TABLE topics (
    id SERIAL PRIMARY KEY,
    level_id INT REFERENCES levels(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    order_index INT NOT NULL
);

-- 4. Quản lý Đơn vị bài học (Units)
CREATE TABLE units (
    id SERIAL PRIMARY KEY,
    topic_id INT REFERENCES topics(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    order_index INT NOT NULL
);

-- 5. Từ điển từ vựng (Lexicon)
CREATE TABLE vocabulary (
    id SERIAL PRIMARY KEY,
    language_id VARCHAR(10) REFERENCES languages(id) ON DELETE CASCADE,
    term VARCHAR(100) NOT NULL,
    phonetic VARCHAR(100),
    part_of_speech VARCHAR(30), -- 'noun', 'verb', 'adj'
    definition TEXT NOT NULL,
    example_sentence TEXT,
    example_translation TEXT
);

-- 6. Quản lý Bài tập (Exercises)
CREATE TABLE exercises (
    id SERIAL PRIMARY KEY,
    unit_id INT REFERENCES units(id) ON DELETE CASCADE,
    skill_type VARCHAR(20) NOT NULL, -- 'reading', 'writing'
    exercise_type VARCHAR(30) NOT NULL, -- 'flashcard', 'cloze', 'matching', 'scrambled', 'guided_writing'
    step_order INT NOT NULL, -- 1, 2, hoặc 3 tương ứng các bước học
    prompt TEXT NOT NULL, -- Đề bài hoặc đoạn văn bản
    metadata JSONB NOT NULL, -- Chứa options, distractors, gợi ý từ, cặp ghép
    correct_answers JSONB NOT NULL -- Mảng các đáp án được chấp nhận
);

-- 7. Tiến độ học của User theo Unit
CREATE TABLE user_unit_progress (
    user_id INT NOT NULL,
    unit_id INT REFERENCES units(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT FALSE,
    score INT DEFAULT 0,
    completed_at TIMESTAMP,
    PRIMARY KEY (user_id, unit_id)
);

-- 8. Quản lý Ôn tập từ vựng ngắt quãng (SRS)
CREATE TABLE user_vocabulary_srs (
    user_id INT NOT NULL,
    vocabulary_id INT REFERENCES vocabulary(id) ON DELETE CASCADE,
    repetition_count INT DEFAULT 0,
    interval_days INT DEFAULT 1,
    ease_factor FLOAT DEFAULT 2.5,
    next_review_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'learning', -- 'learning', 'review', 'mastered'
    PRIMARY KEY (user_id, vocabulary_id)
);
```

---

## 6. LỘ TRÌNH TRIỂN KHAI CHO TIỂU LUẬN (4 TUẦN)

* **Tuần 1: Thiết kế & Setup CSDL**
  * Khởi tạo Schema DB, quan hệ khóa ngoại và Indexes.
  * Viết script seed data mẫu cho 1 Level A1 (gồm 2 Topics, mỗi Topic 3 Units hoàn chỉnh).
* **Tuần 2: Backend Core API**
  * Xây dựng API lộ trình: `GET /api/levels`, `GET /api/topics/:id/units`.
  * Xây dựng API lấy nội dung bài tập theo Unit: `GET /api/units/:id/exercises`.
  * Viết logic chấm điểm bài tập tự động (chuẩn hóa chuỗi, regex matching, JSON validation).
* **Tuần 3: Frontend & Tương tác giao diện**
  * Dựng Dashboard cây lộ trình (Level $\rightarrow$ Topic $\rightarrow$ Unit).
  * Làm UI các dạng bài tập: Flashcard flip, Cloze input, Scrambled word drag/click.
  * Ghép luồng 3 bước trong 1 Unit và lưu trạng thái hoàn thành.
* **Tuần 4: Thuật toán SRS, Viết Báo cáo & Đóng gói Demo**
  * Tích hợp bảng thống kê từ vựng cần ôn tập hôm nay (dựa vào `next_review_at`).
  * Vẽ sơ đồ kiến trúc (Use Case, ERD, Sequence Diagram) đưa vào báo cáo tiểu luận.
  * Đóng gói dự án (Docker hoặc deploy demo lên Vercel/Render).