---
id: architecture-system-flows-system-architecture-and-data-flows
layer: 2-spoke
keywords: ["system", "data", "flows", "system-architecture-and-data-flows", "quiz_sessions", "user_path_progress", "users"]
related_code: []
ai_links:
  - target: "[[architecture/system-flows/unit-progress-and-srs-flow]]"
    when: "sửa thuật toán SM-2 hoặc lưu tiến độ unit"
---

# ĐẶC TẢ KIẾN TRÚC HỆ THỐNG & SƠ ĐỒ LUỒNG DỮ LIỆU TOÀN CỤC (SYSTEM FLOWS)

> **Phương pháp kiến trúc**: 6-Tier Architecture (Client UI ➔ BFF/Gateway ➔ Middleware Guard ➔ Controller ➔ Service ➔ Database PostgreSQL).  
> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Lộ trình WBS Mạng Nơ-ron.  
> **Tài liệu liên quan**: Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (luồng 2.1 còn đúng sau khi sửa; luồng 2.2 phiên học 3 bước / Saga Map đã gỡ khỏi web và được thay thế bởi FEAT-TOEIC-002..010; luồng 2.3 PayOS thật thuộc OQ-19)
> - Quy tắc liên quan: BR-SYS-03, BR-PAY-01, BR-PAY-08, BR-LIM-04, BR-TUT-01..04
> - Chênh lệch với đặc tả: hạ gói khi hết hạn phải tự động (BR-PAY-08) nhưng chỉ chạy khi Admin gọi tay; đặc tả cho phép Sandbox hoặc kích hoạt thủ công/mã kích hoạt từ Admin (BR-LIM-04, BR-ADM-12) mà chưa có; gia sư AI trong 2.2 thuộc mô hình cũ
> - Sai lệch với code: đã sửa trong sơ đồ 2.1 và 2.3: bảng OTP là `password_resets` (không có `verification_tokens`), user được tạo ngay ở bước đăng ký với `PENDING_VERIFICATION`, vai trò `USER`/`PRO_USER` (không có `LEARNER`/`PRO_LEARNER`), route thanh toán `/api/v1/subscriptions/checkout|webhook`, bảng `subscription_orders`/`user_subscriptions`, không có worker tự động; web không lắng nghe trạng thái PAID mà gửi webhook không chữ ký và bị API từ chối 400 (`memofit-web/src/services/subscriptionService.ts:67-71`). Luồng 2.2: không tồn tại `/api/v1/learning/sessions/*` và `/api/v1/ai/explain-error`; API cũ còn `POST /api/v1/curriculum/stages/:id/session/start|complete` nhưng web không gọi. Không có Helmet, Redis, RFC 7807; guard quyền là `requireRole` theo vai trò, `admin_permissions` không được dùng
> - Điểm chờ chốt: OQ-19

---

## 1. TỔNG QUAN KIẾN TRÚC 6 TẦNG (6-TIER ARCHITECTURE) · System Data Flows

Toàn bộ hệ sinh thái Memofit vận hành theo mô hình phân tách trách nhiệm nghiêm ngặt 6 tầng:

```mermaid
flowchart TD
    classDef client fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#a7f3d0;
    classDef bff fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#93c5fd;
    classDef mid fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#c7d2fe;
    classDef ctrl fill:#3b0764,stroke:#c084fc,stroke-width:2px,color:#f3e8ff;
    classDef srv fill:#022c22,stroke:#34d399,stroke-width:2px,color:#d1fae5;
    classDef db fill:#450a0a,stroke:#f87171,stroke-width:2px,color:#fee2e2;

    subgraph Tier1["Tầng 1: Client Presentation Layer"]
        WEB["memofit-web<br/>(React + Tailwind + Framer Motion)"]:::client
        ADM["memofit-admin<br/>(Angular 21 + Material + Tailwind)"]:::client
    end

    subgraph Tier2["Tầng 2: API Gateway & BFF Router"]
        ROUTER["Express 5 Router<br/>(Kebab-case REST Endpoints)"]:::bff
    end

    subgraph Tier3["Tầng 3: Middleware & Security Guards"]
        CORS["CORS"]:::mid --> AUTH_GUARD["JWT Stateless Guard"]:::mid
        AUTH_GUARD --> RBAC_GUARD["RBAC Guard theo vai trò (requireRole)"]:::mid
        RBAC_GUARD --> VALIDATOR["Zod DTO"]:::mid
    end

    subgraph Tier4["Tầng 4: Presentation Controllers"]
        CTRL["Feature Controllers<br/>(HTTP Response Mapper, envelope success/error)"]:::ctrl
    end

    subgraph Tier5["Tầng 5: Domain Service & Business Engines"]
        SRV_AUTH["Auth & OTP Engine"]:::srv
        SRV_LRN["Unit Session Orchestrator"]:::srv
        SRV_SRS["SM-2 Spaced Repetition Engine"]:::srv
        SRV_PAY["PayOS HMAC Gateway Engine"]:::srv
        SRV_AI["Gemini AI Integration Engine"]:::srv
    end

    subgraph Tier6["Tầng 6: Data Persistence & External APIs"]
        PRISMA["Prisma ORM Client ($transaction)"]:::db --> PG[(PostgreSQL 36 Tables)]:::db
        PAYOS_EXT["PayOS Payment Gateway"]:::db
        GEMINI_EXT["Google Gemini API (mặc định gemini-2.5-flash)"]:::db
    end

    WEB & ADM --> ROUTER
    ROUTER --> CORS
    VALIDATOR --> CTRL
    CTRL --> SRV_AUTH & SRV_LRN & SRV_SRS & SRV_PAY & SRV_AI
    SRV_AUTH & SRV_LRN & SRV_SRS --> PRISMA
    SRV_PAY --> PRISMA & PAYOS_EXT
    SRV_AI --> PRISMA & GEMINI_EXT
```

---

## 2. CÁC LUỒNG DỮ LIỆU ĐIỀU HÀNH TRỌNG YẾU (KEY DATA FLOWS) · System Data Flows

### 2.1. Luồng Xác Thực Hai Lớp (OTP Email ➔ Stateless JWT) · System Data Flows

```mermaid
sequenceDiagram
    autonumber
    actor User as Học Viên (Browser)
    participant UI as memofit-web
    participant API as memofit-api (Auth Ctrl)
    participant Srv as AuthService
    participant Mail as SMTP Email Server
    participant DB as PostgreSQL (users, tokens)

    User->>UI: Nhập Email đăng ký & bấm 'Tiếp Tục'
    UI->>API: POST /api/v1/auth/register (tạo users role USER, status PENDING_VERIFICATION) rồi POST /api/v1/auth/otp/send
    API->>Srv: Xử lý tạo mã OTP 6 số
    Srv->>DB: INSERT INTO password_resets (otp, type, expires_at: OTP_TTL_SECONDS)
    Srv->>Mail: Gửi email chứa OTP 6 số thực tế
    API-->>UI: 200 OK (OTP Sent)
    UI-->>User: Mở OTP Verification Modal (Countdown 300s)

    User->>UI: Nhập 6 số OTP
    UI->>API: POST /api/v1/auth/otp/verify (VerifyOtpDTO)
    API->>Srv: Xác thực hash OTP và hạn dùng
    Srv->>DB: DELETE password_resets của email (mã đã dùng)
    Srv->>DB: UPDATE users SET status = 'ACTIVE'
    Srv->>Srv: Ký Access Token (JWT_EXPIRES_IN) + Refresh Token (REFRESH_TOKEN_EXPIRES_IN)
    API-->>UI: 200 OK (JWT Tokens Payload)
    UI->>UI: Lưu Token vào LocalStorage qua authStore
    UI-->>User: Vào tab Nền tảng TOEIC (activeTab mặc định foundation)
```

---

### 2.2. Luồng Phiên Học 3 Bước (Unit Session Orchestrator Engine, đã gỡ khỏi web, chỉ còn giá trị lịch sử) · System Data Flows

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Học Viên
    participant Shell as Unit Shell UI
    participant Orch as Learning Session Engine
    participant AI as Gemini AI Service
    participant DB as PostgreSQL (quiz_sessions, progress)

    Learner->>Shell: Bấm vào Node Unit trên Saga Map
    Shell->>Orch: POST /api/v1/learning/sessions/start (unitId)
    Orch->>DB: INSERT INTO quiz_sessions (current_step: 1, is_completed: false)
    Orch-->>Shell: Trả về DTO Bước 1 (Flashcards 3D Deck)
    
    Note over Shell: Bước 1: Lật thẻ 3D & nghe audio phát âm IPA
    Learner->>Shell: Hoàn thành lướt thẻ từ
    Shell->>Orch: POST /api/v1/learning/sessions/step (step: 2)
    Orch-->>Shell: Trả về DTO Bước 2 (Bài đọc hiểu B1)

    Note over Shell: Bước 2: Đọc hiểu & Click từ tra nghĩa Popover
    Learner->>Shell: Đọc xong, bấm chuyển bước luyện tập
    Shell->>Orch: POST /api/v1/learning/sessions/step (step: 3)
    Orch-->>Shell: Trả về DTO Bước 3 (Word Scramble & Guided Translation)

    Note over Shell: Bước 3: Luyện viết & Dịch câu
    alt Học viên làm sai câu
        Learner->>Shell: Gõ câu sai trật tự ngữ pháp
        Shell->>AI: POST /api/v1/ai/explain-error (câu sai + câu chuẩn)
        AI-->>Shell: Trả về phân tích lỗi bằng tiếng Việt
        Shell-->>Learner: Trượt Drawer giải thích ngữ pháp lên, cho phép sửa lại
    else Học viên làm đúng
        Learner->>Shell: Gõ câu hoàn chỉnh chính xác
        Shell->>Orch: POST /api/v1/learning/sessions/complete
        Orch->>DB: UPDATE quiz_sessions (is_completed: true, 100%)
        Orch->>DB: UPDATE user_path_progress (Mở khóa Unit tiếp theo)
        Orch->>DB: UPDATE streaks (Tăng streak +1, ghi log hôm nay)
        Orch-->>Shell: 200 OK (Session Summary)
        Shell-->>Learner: Kích hoạt Victory Animation & quay lại Roadmap
    end
```

---

### 2.3. Luồng Thanh Toán Tức Thì VietQR PayOS & Thu Hồi Tự Động · System Data Flows

```mermaid
sequenceDiagram
    autonumber
    actor User as Học Viên
    participant UI as memofit-web
    participant API as memofit-api (Billing/Payment)
    participant PayOS as PayOS Payment Gateway
    participant Bank as App Ngân Hàng Học Viên
    participant Cron as Admin gọi POST /api/v1/subscriptions/admin/cron-expire
    participant DB as PostgreSQL (subscription_orders, user_subscriptions)

    User->>UI: Chọn gói PRO 1 Năm (599,000đ) ➔ Bấm Thanh Toán
    UI->>API: POST /api/v1/subscriptions/checkout (planId)
    API->>PayOS: Gọi SDK tạo link thanh toán VietQR động
    PayOS-->>API: Trả về mã QR kèm orderCode & amount
    API->>DB: INSERT INTO subscription_orders (order_code, amount, status: 'PENDING')
    API-->>UI: Trả về VietQR Checkout Modal
    UI-->>User: Hiển thị mã QR động kèm listener lắng nghe

    User->>Bank: Quét mã QR & chuyển khoản 599,000đ
    Bank->>PayOS: Giao dịch thành công tức thì
    PayOS->>API: Webhook POST /api/v1/subscriptions/webhook (Kèm HMAC Signature)
    API->>API: Kiểm tra chữ ký bằng SDK payos.webhooks.verify (PAYOS_CHECKSUM_KEY)
    API->>DB: BEGIN TRANSACTION
    API->>DB: UPDATE subscription_orders SET status = 'PAID' WHERE status <> 'PAID'
    API->>DB: INSERT INTO user_subscriptions (end_date: NOW() + plan.duration_days)
    API->>DB: UPDATE users SET role = 'PRO_USER'
    API->>DB: COMMIT TRANSACTION
    API-->>PayOS: 200 OK (Webhook Received)
    UI->>API: Nút xác nhận gửi POST /api/v1/subscriptions/webhook không chữ ký ➔ 400 (không có listener PAID)
    UI-->>User: Học viên thấy quyền PRO sau khi tải lại access-context

    Note over Cron,DB: Hết hạn gói: chỉ chạy khi Admin gọi thủ công, chưa có lịch tự động
    Cron->>DB: SELECT user_subscriptions WHERE end_date < NOW() AND status = 'ACTIVE'
    Cron->>DB: UPDATE user_subscriptions SET status = 'EXPIRED'
    Cron->>DB: UPDATE users SET role = 'USER' nếu không còn thuê bao hiệu lực
```

---

## 3. NGUYÊN TẮC BẢO TOÀN DỮ LIỆU & GIAO DỊCH (ACID INTEGRITY) · System Data Flows

1. **Transaction Atomic ($transaction)**:
   - Toàn bộ thao tác ghi nhận đơn hàng, kích hoạt quyền lợi, hoặc cập nhật phiên học liên đới từ 2 bảng trở lên bắt buộc thực thi qua `prisma.$transaction([ ... ])`.
   - Nếu bất kỳ câu lệnh nào thất bại, toàn bộ trạng thái CSDL lập tức rollback, không bao giờ phát sinh bản ghi mồ côi (orphaned records).
2. **Idempotency Key (Chống lặp giao dịch)**:
   - Webhook thanh toán chống xử lý lặp bằng điều kiện `status <> 'PAID'` trên `subscription_orders` (`memofit-api/src/services/subscription.service.js:189-197`). Hệ thống không dùng Redis và chưa có khóa idempotency cho Đánh giá SM-2 hay các lời gọi AI (BR-LIM-03 yêu cầu chống bấm nộp lặp).

---

## Smart Links · System Data Flows

- SM-2 cập nhật `ease_factor`, `interval_days`, `next_review_date`; unit 3 bước (đã gỡ khỏi web) nạp từ mới vào hàng đợi SRS ([READ-IF: sửa thuật toán SM-2 hoặc lưu tiến độ unit] [[architecture/system-flows/unit-progress-and-srs-flow|unit-progress-and-srs-flow]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi `{ success: false, error: { code, message } }` (RFC 7807 mới là chuẩn mục tiêu, code chưa áp dụng) ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Thiết kế cũ 28 bảng chia 7 phân hệ; `schema.prisma` hiện có 36 model (30 đã commit + 6 bảng TOEIC chưa commit) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
