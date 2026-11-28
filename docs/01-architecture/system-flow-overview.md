---
id: 01-architecture-system-flow-overview
layer: 2-spoke
keywords: ["system", "flow", "overview", "system-flow-overview", "/api/collections", "/api/quiz-sessions", "collections", "questions", "user_vocabulary_progress", "vocabularies"]
related_code: []
ai_links:
  - target: "[[architecture/system-flows/system-architecture-and-data-flows]]"
    when: "sửa luồng OTP→JWT, phiên học 3 bước hoặc thanh toán PayOS"
  - target: "[[architecture/system-flows/unit-progress-and-srs-flow]]"
    when: "sửa thuật toán SM-2 hoặc lưu tiến độ unit"
---

# System Flow Overview (Tổng Thể Toàn Hệ Thống Memofit)

> **Hệ thống**: Memofit — Spaced Repetition Learning & AI Question Generation  
> **Kiến trúc**: Multi-Tier Architecture (Client SPA/SSR Angular 21 $\leftrightarrow$ REST API Express 5 $\leftrightarrow$ PostgreSQL / Prisma $\leftrightarrow$ Gemini AI & TTS)

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (tổng quan thời repo `front-end` Angular duy nhất; học viên nay dùng `memofit-web` React, mô hình học đã được thay thế bởi FEAT-TOEIC-002..010)
> - Quy tắc liên quan: BR-SYS-01..03, BR-FND-02, BR-ADM-06..09
> - Chênh lệch với đặc tả: SM-2 thang 0–5 trái 3 mức Quên / Khó nhớ / Đã thuộc của BR-FND-02 (OQ-02); học viên tự sinh câu hỏi AI (`UI_AI`) trái quy trình Admin duyệt BR-ADM-06..09, BR-LIM-02
> - Sai lệch với code: frontend học viên là React (`memofit-web`), Angular chỉ còn ở `memofit-admin`; Piper TTS chỉ ở admin, web dùng `speechSynthesis`; `POST /api/questions/generate-ai` chỉ cho `STAFF_CONTENT` (`memofit-api/src/routes/questions.route.js:30`); không có trang `/practice`; envelope thực tế `{ success, data, message?, meta?, timestamp }` và lỗi `{ success: false, error: { code, message }, timestamp }` (`memofit-api/src/utils/apiResponse.js:11-40`), đã sửa mục 3; đăng ký tạo user `PENDING_VERIFICATION`, OTP gửi qua `POST /api/v1/auth/otp/send` riêng. Công thức SM-2 mục 2.3 khớp `memofit-api/src/services/sm2.service.js`
> - Điểm chờ chốt: OQ-02

---

## 1. TỔNG QUAN TÁC NHÂN & HỆ THỐNG (ACTORS & COMPONENTS) · System Flow Overview

```mermaid
graph TD
    Learner((Học Viên / Learner))
    
    subgraph Frontend ["Front-End (Angular 21 + SSR)"]
        UI_Auth[Auth Components: Login/Register/OTP]
        UI_Vocab[Vocabulary & Collection UI]
        UI_Practice[Practice & Flashcard UI]
        UI_AI[Generate Questions UI]
        UI_Dash[Dashboard & Streak Tracker]
        TTS_Engine[ONNX Web Piper TTS Client]
    end

    subgraph Backend ["Back-End (Express 5 + Prisma)"]
        API_Auth[Auth Controller & JWT Service]
        API_Vocab[Vocab & Collection Controllers]
        API_Practice[Quiz Sessions & Results]
        SM2_Engine[SM-2 Calculation Engine]
        API_AI[AI Service & Gemini Prompting]
    end

    subgraph DataServices ["Database & External Providers"]
        PostgreSQL[(PostgreSQL via Prisma ORM)]
        GeminiAPI[Google Generative AI Gemini API]
        SMTP[SMTP Email Provider]
    end

    Learner --> UI_Auth & UI_Vocab & UI_Practice & UI_AI & UI_Dash
    UI_Auth --> API_Auth
    UI_Vocab --> API_Vocab
    UI_Practice --> API_Practice
    UI_AI --> API_AI
    
    API_Auth --> SMTP & PostgreSQL
    API_Vocab --> PostgreSQL
    API_Practice --> SM2_Engine & PostgreSQL
    API_AI --> GeminiAPI & PostgreSQL
    UI_Practice --> TTS_Engine
```

---

## 2. LUỒNG DỮ LIỆU CỐT LÕI (CORE EXECUTION FLOWS) · System Flow Overview

### 2.1. Luồng Xác Thực & Cấp Phát JWT (Authentication Flow) · System Flow Overview
1. Học viên gửi yêu cầu đăng ký/đăng nhập từ Frontend.
2. Backend kiểm tra tài khoản, hash password với `bcrypt`.
3. Khi đăng ký mới: Backend sinh OTP 6 số và gửi mail qua `nodemailer`.
4. Khi đăng nhập thành công: Backend cấp JWT Access Token và Refresh Token.
5. Frontend lưu trữ token qua Interceptor và tự động gắn header `Authorization: Bearer <token>` cho mọi request sau đó.

### 2.2. Luồng Quản Lý Từ Vựng & Sinh Câu Hỏi Tự Động Bằng AI · System Flow Overview
1. Học viên tạo Bộ từ vựng (`collections`) và thêm các từ vựng (`vocabularies`) hoặc tải lên qua file Excel (`exceljs`).
2. Yêu cầu sinh câu hỏi trắc nghiệm/điền từ được gửi tới `POST /api/questions/generate-ai`.
3. `ai.service.js` nạp danh sách từ vựng, tạo structured prompt gửi tới Google Gemini API (`@google/generative-ai`).
4. Gemini sinh câu hỏi theo chuẩn JSON (gồm câu hỏi, đáp án đúng, 3 lựa chọn gây nhiễu, giải thích ngữ cảnh).
5. Backend validate kết quả qua Zod, lưu vào bảng `questions` và liên kết với từ vựng.

### 2.3. Luồng Luyện Tập & Thuật Toán Lặp Lại Ngắt Quãng SuperMemo-2 (SM-2) · System Flow Overview
1. Học viên bắt đầu phiên học flashcard/quiz (`/practice`).
2. Hệ thống truy vấn các từ vựng cần ôn tập dựa trên `next_review_date <= NOW()`.
3. Học viên đánh giá mức độ nhớ theo thang điểm Quality (0 - 5):
   - **5 - Hoàn hảo**: Nhớ ngay lập tức.
   - **4 - Tốt**: Nhớ sau một chút do dự.
   - **3 - Đạt**: Nhớ được nhưng mất nhiều công sức.
   - **2 - Sai**: Đoán sai nhưng nhận ra khi thấy đáp án.
   - **1 - Quên**: Hoàn toàn không nhớ.
   - **0 - Trống rỗng**: Chưa từng thấy từ này.
4. SM-2 Engine tính toán:
   - $EF' = EF + (0.1 - (5 - q) \times (0.08 + (5 - q) \times 0.02))$ (Tối thiểu $EF \ge 1.3$)
   - Nếu $q < 3$: Reset $Repetitions = 0$, $Interval = 1$ ngày.
   - Nếu $q \ge 3$:
     - $Repetitions = 1 \implies Interval = 1$ ngày
     - $Repetitions = 2 \implies Interval = 6$ ngày
     - $Repetitions > 2 \implies Interval = Interval_{cũ} \times EF'$
5. Cập nhật `user_vocabulary_progress` với `next_review_date = NOW() + Interval`.

---

## 3. QUY ƯỚC API & TRẠNG THÁI (CONVENTIONS & STANDARDS) · System Flow Overview

- **API Base Path**: `/api/v1/` (đăng ký song song `/api/`; kebab-case danh từ số nhiều, ví dụ `/api/v1/collections`, `/api/v1/quiz-sessions`).
- **Response Envelope**:
  ```json
  {
    "success": true,
    "data": {},
    "message": "Operation completed successfully",
    "timestamp": "2026-11-27T00:00:00.000Z"
  }
  ```
- **Error Envelope**:
  ```json
  {
    "success": false,
    "error": { "code": "NOT_FOUND", "message": "Chi tiết thông báo lỗi" },
    "timestamp": "2026-11-27T00:00:00.000Z"
  }
  ```
- **Soft Deletes**: Tất cả các bảng chính áp dụng cờ `is_delete` (`@db.Bit(1)`).

---

## Smart Links · System Flow Overview

- Luồng chi tiết 6 tầng: OTP Email → JWT stateless, Unit Session 3 bước (đã gỡ khỏi web), VietQR PayOS + thu hồi gói (chỉ chạy thủ công) ([READ-IF: sửa luồng OTP→JWT, phiên học 3 bước hoặc thanh toán PayOS] [[architecture/system-flows/system-architecture-and-data-flows|system-architecture-and-data-flows]]).
- SM-2 cập nhật `ease_factor`, `interval_days`, `next_review_date` theo công thức EF' = EF + (0.1 - (5 - q)(0.08 + (5 - q)0.02)) ([READ-IF: sửa thuật toán SM-2 hoặc lưu tiến độ unit] [[architecture/system-flows/unit-progress-and-srs-flow|unit-progress-and-srs-flow]]).
- Quy ước API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi `{ success: false, error: { code, message } }` (RFC 7807 mới là chuẩn mục tiêu, code chưa áp dụng) ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
