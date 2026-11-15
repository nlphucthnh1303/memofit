---
id: architecture-system-architecture-and-api-spec
layer: 2-spoke
keywords: ["system", "api", "spec", "system-architecture-and-api-spec", "/api/v1/collections", "/api/v1/learning-paths", "/api/auth", "/api/users", "/api/auth/register", "/api/auth/verify-otp", "user_path_progress", "user_vocabulary_progress", "vocabularies"]
related_code: []
ai_links:
  - target: "[[architecture/enterprise-crm-billing-database-spec]]"
    when: "thay đổi cột, quan hệ hoặc migration Prisma"
---

# TÀI LIỆU KIẾN TRÚC HỆ THỐNG & ĐẶC TẢ API TOÀN DIỆN (SYSTEM ARCHITECTURE & RESTFUL API SPECIFICATION)

---

## 1. TỔNG QUAN KIẾN TRÚC HỆ THỐNG (SYSTEM ARCHITECTURE) · System API Spec

Hệ sinh thái **Memofit** được tổ chức theo mô hình phân tách độc lập (Decoupled Multi-Project Architecture) gồm 3 repository riêng biệt kết nối qua RESTful API:

```mermaid
graph TD
    subgraph Frontend Layer
        Web["memofit-web (React + Vite + Tailwind + Framer Motion)<br/>Học viên: Duolingo-style, Gamified, SRS"]
        Admin["memofit-admin (Angular 21 + SSR + Material)<br/>Quản trị viên: CMS Lộ trình, Quản lý kho từ, Phân quyền"]
    end

    subgraph API Gateway & Service Layer
        API["memofit-api (Node.js + Express 5)<br/>Authentication, RBAC Middleware, SM-2 Engine, PayOS Integration"]
    end

    subgraph Data & Third-party Services
        DB[("PostgreSQL Database (Prisma ORM)")]
        Gemini["Google Gemini AI (2.5-flash / 2.0-flash-lite)<br/>Sinh câu hỏi Cloze/MCQ, Phân tích ngữ cảnh"]
        PayOS["Cổng thanh toán PayOS (VietQR Webhook)"]
        Storage["Local Uploads / CDN (/uploads)"]
    end

    Web -->|HTTP / JSON + JWT| API
    Admin -->|HTTP / JSON + JWT Admin| API
    API -->|Prisma Client| DB
    API -->|REST SDK| Gemini
    API -->|HMAC-SHA256 Webhook & Links| PayOS
    API -->|Static File Serving| Storage
```

---

## 2. NGUYÊN TẮC THIẾT KẾ & CHUẨN MỰC API (API DESIGN CONVENTIONS) · System API Spec

1. **Chuẩn RESTful**:
   - Sử dụng danh từ số nhiều, chữ thường dạng `kebab-case`: `/api/v1/collections`, `/api/v1/learning-paths`.
   - Sử dụng đúng HTTP Method: `GET` (đọc), `POST` (tạo mới/action), `PUT` / `PATCH` (cập nhật), `DELETE` (xóa mềm/cứng).
2. **Cơ chế xác thực & Phân quyền (Auth & RBAC)**:
   - Header: `Authorization: Bearer <accessToken>`.
   - Role Matrix: `USER`, `PRO_USER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`.
3. **Cấu trúc phản hồi tiêu chuẩn (Uniform Response Format)**:
   - **Thành công**:
     ```json
     {
       "success": true,
       "message": "Thông điệp mô tả kết quả",
       "data": { ... },
       "meta": { "page": 1, "limit": 20, "total": 100 }
     }
     ```
   - **Thất bại**:
     ```json
     {
       "success": false,
       "message": "Mô tả nguyên nhân lỗi",
       "errorCode": "INVALID_CREDENTIALS",
       "errors": [ ... ]
     }
     ```
4. **Zero-Comment Policy**: Mã nguồn triển khai không chứa comment rác; toàn bộ giải thích logic thuật toán (SM-2, Gemini Prompting) được ghi chép tập trung tại tài liệu này.

---

## 3. ĐẶC TẢ CHI TIẾT CÁC PHÂN HỆ API (RESTFUL API SPECIFICATIONS) · System API Spec

### 3.1. Phân Hệ Xác Thực & Người Dùng (`/api/auth`, `/api/users`) · System API Spec

| Method  | Endpoint                    | Quyền  | Mô tả                                                    |
| :------ | :-------------------------- | :----- | :------------------------------------------------------- |
| `POST`  | `/api/auth/register`        | Public | Đăng ký tài khoản mới & gửi OTP qua email                |
| `POST`  | `/api/auth/verify-otp`      | Public | Xác thực OTP đăng ký                                     |
| `POST`  | `/api/auth/login`           | Public | Đăng nhập hệ thống (Trả về AccessToken, User Info, Role) |
| `POST`  | `/api/auth/forgot-password` | Public | Yêu cầu gửi OTP đặt lại mật khẩu                         |
| `POST`  | `/api/auth/reset-password`  | Public | Xác thực OTP và cập nhật mật khẩu mới                    |
| `GET`   | `/api/users/me`             | USER+  | Lấy thông tin cá nhân, Streak, Hearts, Level, EXP        |
| `PATCH` | `/api/users/me`             | USER+  | Cập nhật thông tin profile cá nhân                       |
| `GET`   | `/api/users`                | ADMIN  | Lấy danh sách người dùng kèm bộ lọc phân trang           |

#### Chi tiết Payload Đăng nhập (`POST /api/auth/login`)
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "Password@123"
  }
  ```
- **Response Success (200 OK)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "phucthinh",
      "email": "user@example.com",
      "role": "USER",
      "hearts": 5,
      "exp_points": 120,
      "current_streak": 3
    }
  }
  ```

---

### 3.2. Phân Hệ Bộ Từ Vựng & Từ Điển (`/api/collections`, `/api/vocabularies`) · System API Spec

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/collections` | USER+ | Danh sách bộ từ vựng (System & Personal) |
| `POST` | `/api/collections` | USER+ | Tạo bộ từ vựng mới |
| `GET` | `/api/collections/:id` | USER+ | Chi tiết bộ từ vựng kèm danh sách từ |
| `PUT` | `/api/collections/:id` | Owner/ADMIN | Cập nhật thông tin bộ từ vựng |
| `DELETE`| `/api/collections/:id` | Owner/ADMIN | Xóa mềm bộ từ vựng |
| `GET` | `/api/vocabularies` | USER+ | Tra cứu từ vựng theo `collection_id` hoặc từ khóa |
| `POST` | `/api/vocabularies` | MOD/ADMIN | Thêm từ mới (Từ, POS, IPA, Nghĩa, Ví dụ) |
| `POST` | `/api/vocabularies/bulk`| MOD/ADMIN | Nhập danh sách từ vựng hàng loạt qua file/JSON |

---

### 3.3. Phân Hệ Lộ Trình Học & Đơn Vị Bài Học (`/api/learning-paths`, `/api/stages`) · System API Spec

Mô hình phân cấp hỗ trợ vòng lặp sư phạm 3 bước (**Vocab $\rightarrow$ Context Reading $\rightarrow$ Writing Application**):

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Học viên (memofit-web)
    participant API as Backend (memofit-api)
    participant DB as PostgreSQL DB
    participant AI as Gemini AI Service

    Learner->>API: GET /api/learning-paths (Xem cây lộ trình)
    API->>DB: Query paths + stages + progress
    DB-->>API: Data lộ trình
    API-->>Learner: Trả về danh sách chặng (Locked / Unlocked)

    Learner->>API: GET /api/stages/:id/unit-session (Bắt đầu Unit)
    API->>DB: Lấy Vocabularies + Reading + Exercises
    alt Thiếu câu hỏi ngữ cảnh
        API->>AI: Sinh câu hỏi Cloze/Sentence Scramble
        AI-->>API: Trả về JSON câu hỏi
    end
    API-->>Learner: Dữ liệu 3 bước (Flashcard, Passage, Scramble Exercises)

    Learner->>API: POST /api/stages/:id/submit (Nộp bài hoàn thành Unit)
    API->>DB: Cập nhật user_path_progress + SM-2 user_vocabulary_progress
    API-->>Learner: Kết quả, Thưởng EXP (+15), Tăng Streak (+1)
```

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/learning-paths` | USER+ | Lấy toàn bộ cây lộ trình và tiến trình mở khóa |
| `POST` | `/api/learning-paths` | ADMIN | Khởi tạo lộ trình học mới (Target Band, CEFR) |
| `GET` | `/api/stages/:id/unit-session` | USER+ | Khởi tạo phiên học 3 bước cho Unit cụ thể |
| `POST` | `/api/stages/:id/submit` | USER+ | Nộp kết quả Unit, tính điểm, cộng EXP, cập nhật SM-2 |

---

### 3.4. Phân Hệ Bài Tập & Luyện Tập Thông Minh (`/api/questions`, `/api/quiz-sessions`, `/api/quiz-results`) · System API Spec

Hỗ trợ các dạng bài tập tương tác (Flashcard, Cloze Test, Scrambled Words, Collocation Matching):

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/questions/generate-ai` | MOD/ADMIN | Gọi Gemini sinh tự động câu hỏi MCQ hoặc Cloze Test |
| `POST` | `/api/quiz-sessions` | USER+ | Bắt đầu phiên kiểm tra hoặc luyện tập tự do |
| `POST` | `/api/quiz-results` | USER+ | Lưu kết quả từng câu hỏi (Thời gian phản hồi, tính SM-2) |
| `GET` | `/api/quiz-sessions/:id/summary` | USER+ | Thống kê kết quả sau bài quiz |

---

### 3.5. Phân Hệ Ghi Nhớ Ngắt Quãng SM-2 (`/api/user-vocabulary-progress`) · System API Spec

Quản lý chu kỳ ôn tập ngắt quãng dựa trên thuật toán SuperMemo-2 (SM-2):

* **Thuật toán tính toán chu kỳ**:
  $$EF' = EF + (0.1 - (5 - q) \times (0.08 + (5 - q) \times 0.02))$$
  * $q \in [0, 5]$: Đánh giá độ nhớ từ người học (0: Quên hoàn toàn, 5: Nhớ hoàn hảo).
  * $EF'$: Hệ số dễ (Ease Factor), cận dưới tối thiểu $1.3$.
  * Chu kỳ ôn tiếp theo: $I(1) = 1\text{ ngày}$, $I(2) = 6\text{ ngày}$, $I(n) = I(n-1) \times EF'$.

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/user-vocabulary-progress/due` | USER+ | Lấy danh sách các từ vựng cần ôn tập hôm nay |
| `POST` | `/api/user-vocabulary-progress/review`| USER+ | Đánh giá độ nhớ từ ($q \in 0..5$) và cập nhật `next_review_date` |
| `GET` | `/api/user-vocabulary-progress/stats` | USER+ | Biểu đồ từ vựng: Đang học, Cảnh báo, Đã thành thạo |

---

### 3.6. Phân Hệ Tích Hợp Gemini AI (`/api/ai`) · System API Spec

Tận dụng sức mạnh của Google Gemini API (`gemini-2.5-flash` / `gemini-2.0-flash-lite`):

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/generate-unit-passage` | MOD/ADMIN | Nhập 5-7 từ vựng $\rightarrow$ Sinh đoạn văn đọc hiểu B1 + 2 câu hỏi |
| `POST` | `/api/ai/explain-mistake` | USER+ | Gửi câu làm sai $\rightarrow$ Trả về phân tích ngữ pháp tiếng Việt 1-2 câu |
| `POST` | `/api/ai/smart-distractors` | MOD/ADMIN | Sinh 3 từ nhiễu cùng từ loại, cùng độ khó theo chuẩn thi |

---

### 3.7. Phân Hệ Đăng Ký Gói Pro & Thanh Toán PayOS (`/api/subscriptions`) · System API Spec

Tích hợp cổng thanh toán trực tuyến VietQR qua PayOS với cơ chế Webhook chữ ký an toàn (HMAC-SHA256):

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Web as memofit-web
    participant API as memofit-api
    participant PayOS as Cổng PayOS VietQR
    participant Bank as Ngân hàng / App QR

    User->>Web: Chọn gói PRO (1 Tháng / 1 Năm)
    Web->>API: POST /api/subscriptions/checkout
    API->>PayOS: Tạo Link thanh toán (orderCode, amount)
    PayOS-->>API: Trả về checkoutUrl & QR Code
    API-->>Web: Trả về link thanh toán
    Web-->>User: Mở Popup mã VietQR

    User->>Bank: Quét mã QR & Thanh toán thành công
    Bank->>PayOS: Khớp lệnh tiền vào
    PayOS->>API: POST /api/subscriptions/webhook (Kèm Signature)
    Note over API: Kiểm tra chữ ký HMAC-SHA256
    API->>API: Cập nhật Role: PRO_USER & Kích hoạt vô hạn Tim (Hearts)
    API-->>PayOS: 200 OK (Đã xác nhận)
    Web->>API: Polling / SSE kiểm tra trạng thái đơn
    API-->>Web: Đơn hoàn tất! Nâng cấp PRO thành công
```

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/subscriptions/checkout` | USER+ | Tạo đơn hàng mua gói PRO và nhận VietQR PayOS |
| `POST` | `/api/subscriptions/webhook` | Public | Webhook PayOS gọi tự động xác nhận thanh toán |
| `GET` | `/api/subscriptions/status/:orderCode` | USER+ | Kiểm tra trạng thái đơn hàng |

---

## 4. CHIẾN LƯỢC TRIỂN KHAI & BẢO MẬT HỆ THỐNG · System API Spec

1. **Bảo mật Webhook & API**:
   - Sử dụng chữ ký `CHECKSUM_KEY` của PayOS để xác thực mọi webhook đến, chống giả mạo đơn hàng.
   - Giới hạn tần suất gọi API (Rate Limiting) trên các endpoint nhạy cảm như `/api/auth/login`, `/api/ai/*`.
2. **Quản lý Media & Tải tệp (`/api/media`)**:
   - Lưu trữ tại `/uploads` và phục vụ dưới dạng tĩnh qua Express Static hoặc S3 CDN.
3. **Cơ chế Xử lý Lỗi Toàn cục (Global Error Handling)**:
   - Toàn bộ lỗi được gom về Middleware Error Handler chuẩn hóa, ghi log lỗi ra console và che giấu stack trace khi chạy Production.

---

## Smart Links · System API Spec

- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Schema chuẩn: 28 bảng Prisma chia 7 phân hệ (RBAC & AI, CRM, thuê bao PayOS, lộ trình, từ vựng, đề thi, tiến trình SM-2) ([READ-IF: thay đổi cột, quan hệ hoặc migration Prisma] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
