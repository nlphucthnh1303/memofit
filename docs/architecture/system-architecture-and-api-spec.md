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

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (đặc tả API thời bản đồ ải học; phần học viên đã được thay thế bởi FEAT-TOEIC-002..010, danh mục endpoint hiện hành ở `project-tabs-and-features-map.md`)
> - Quy tắc liên quan: BR-SYS-01..03, BR-PAY-01, BR-PAY-08, BR-LIM-04, BR-TUT-01
> - Chênh lệch với đặc tả: mô hình Duolingo-style có Tim/EXP và phiên học 3 bước (không có trong đặc tả); PRO "vô hạn Tim"; thiếu toàn bộ API TOEIC 4 kỹ năng, sổ lỗi, hạn mức AI; PayOS thật thuộc OQ-19
> - Sai lệch với code: route thật có tiền tố `/api/v1` (song song `/api`); không tồn tại `/learning-paths`, `/stages/:id/unit-session`, `/stages/:id/submit`, `/quiz-sessions/:id/summary`, `/user-vocabulary-progress/stats`, `/ai/generate-unit-passage`, `/ai/explain-mistake`, `/ai/smart-distractors`, `/subscriptions/status/:orderCode`, `/vocabularies/bulk` (đã sửa trong bảng sang route thật hoặc ghi "không tồn tại"); phản hồi đăng nhập không có `hearts`/`exp_points`; lỗi trả `{ success: false, error: { code, message }, timestamp }`; không có rate limiting; web không polling/SSE trạng thái đơn mà gửi webhook không chữ ký tới `/subscriptions/webhook` và bị API từ chối 400 (`memofit-web/src/services/subscriptionService.ts:67-71`, `memofit-api/src/services/subscription.service.js:153-162`); webhook không ghi `payment_transactions`; Gemini mặc định `gemini-2.5-flash`. Sơ đồ mermaid giữ nguyên làm lịch sử
> - Điểm chờ chốt: OQ-05, OQ-19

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
| `GET`   | `/api/users/me`             | USER+  | Lấy thông tin cá nhân, Streak, quyền Pro và lượt AI (không còn Hearts/EXP) |
| `PUT`   | `/api/users/me`             | USER+  | Cập nhật thông tin profile cá nhân                       |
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
| `POST` | `/api/vocabularies/import/preview` & `/import/confirm` | MOD/ADMIN | Nhập danh sách từ vựng hàng loạt qua file Excel (xem trước rồi xác nhận) |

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
| `GET` | `/api/v1/curriculum/paths` | USER+ | Lấy toàn bộ cây lộ trình và tiến trình mở khóa (Legacy, web không còn gọi) |
| `POST` | `/api/v1/curriculum/paths` | ADMIN | Khởi tạo lộ trình học mới (Target Band, CEFR) |
| `POST` | `/api/v1/curriculum/stages/:id/session/start` | USER+ | Khởi tạo phiên học 3 bước cho Unit cụ thể (API còn, giao diện web đã gỡ) |
| `POST` | `/api/v1/curriculum/stages/:id/session/complete` | USER+ | Nộp kết quả Unit, cập nhật tiến độ (không còn EXP) |

---

### 3.4. Phân Hệ Bài Tập & Luyện Tập Thông Minh (`/api/questions`, `/api/quiz-sessions`, `/api/quiz-results`) · System API Spec

Hỗ trợ các dạng bài tập tương tác (Flashcard, Cloze Test, Scrambled Words, Collocation Matching):

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/questions/generate-ai` | MOD/ADMIN | Gọi Gemini sinh tự động câu hỏi MCQ hoặc Cloze Test |
| `POST` | `/api/quiz-sessions` | USER+ | Bắt đầu phiên kiểm tra hoặc luyện tập tự do |
| `POST` | `/api/quiz-results` | USER+ | Lưu kết quả từng câu hỏi (Thời gian phản hồi, tính SM-2) |
| `GET` | `/api/quiz-sessions/:id` | USER+ | Chi tiết phiên quiz (không có endpoint `/summary`) |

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
| `POST` | `/api/user-vocabulary-progress/review`| USER+ | Đánh giá độ nhớ từ (`rating` $\in 0..5$, kèm `vocabulary_id`) và cập nhật `next_review_date` |
| `GET` | `/api/user-vocabulary-progress/stats` | — | Không tồn tại trong code |

---

### 3.6. Phân Hệ Tích Hợp Gemini AI (`/api/ai`) · System API Spec

Tận dụng sức mạnh của Google Gemini API (`gemini-2.5-flash` / `gemini-2.0-flash-lite`):

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/generate-passage` | MOD/ADMIN | Sinh đoạn văn đọc hiểu theo chủ đề, band và từ khóa |
| `POST` | `/api/ai/analyze-error` | USER+ | Gia sư AI chế độ `SOCRATIC`/`EXPLAIN` cho câu làm sai (không trừ lượt AI) |
| `POST` | `/api/ai/generate-questions` | MOD/ADMIN | Sinh câu hỏi từ bộ từ vựng (không có endpoint `smart-distractors` riêng) |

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
| `GET` | `/api/subscriptions/orders/my` & `/api/subscriptions/my` | USER+ | Danh sách đơn của tôi và thuê bao đang hiệu lực (không có `/status/:orderCode`) |

---

## 4. CHIẾN LƯỢC TRIỂN KHAI & BẢO MẬT HỆ THỐNG · System API Spec

1. **Bảo mật Webhook & API**:
   - Sử dụng chữ ký `CHECKSUM_KEY` của PayOS để xác thực mọi webhook đến, chống giả mạo đơn hàng.
   - Giới hạn tần suất gọi API (Rate Limiting) trên `/api/auth/login`, `/api/ai/*`: chưa triển khai (không có thư viện rate-limit trong `memofit-api/package.json`); OTP có giới hạn số lần sai và thời gian chờ gửi lại qua `OTP_MAX_ATTEMPTS`, `OTP_RESEND_COOLDOWN_SECONDS`.
2. **Quản lý Media & Tải tệp (`/api/media`)**:
   - Lưu trữ tại `/uploads` và phục vụ dưới dạng tĩnh qua Express Static hoặc S3 CDN.
3. **Cơ chế Xử lý Lỗi Toàn cục (Global Error Handling)**:
   - Toàn bộ lỗi được gom về Middleware Error Handler chuẩn hóa, ghi log lỗi ra console và che giấu stack trace khi chạy Production.

---

## Smart Links · System API Spec

- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi `{ success: false, error: { code, message } }` (RFC 7807 mới là chuẩn mục tiêu, code chưa áp dụng) ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([READ-IF: thay đổi cột, quan hệ hoặc migration Prisma] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
