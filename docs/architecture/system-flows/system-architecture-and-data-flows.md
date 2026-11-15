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
        CORS["CORS & Helmet"]:::mid --> AUTH_GUARD["JWT Stateless Guard"]:::mid
        AUTH_GUARD --> RBAC_GUARD["Dynamic RBAC Matrix Guard"]:::mid
        RBAC_GUARD --> VALIDATOR["Zod / Class-Validator DTO"]:::mid
    end

    subgraph Tier4["Tầng 4: Presentation Controllers"]
        CTRL["Feature Controllers<br/>(HTTP Response Mapper, RFC 7807)"]:::ctrl
    end

    subgraph Tier5["Tầng 5: Domain Service & Business Engines"]
        SRV_AUTH["Auth & OTP Engine"]:::srv
        SRV_LRN["Unit Session Orchestrator"]:::srv
        SRV_SRS["SM-2 Spaced Repetition Engine"]:::srv
        SRV_PAY["PayOS HMAC Gateway Engine"]:::srv
        SRV_AI["Gemini AI Integration Engine"]:::srv
    end

    subgraph Tier6["Tầng 6: Data Persistence & External APIs"]
        PRISMA["Prisma ORM Client ($transaction)"]:::db --> PG[(PostgreSQL 28 Tables)]:::db
        PAYOS_EXT["PayOS Payment Gateway"]:::db
        GEMINI_EXT["Google Gemini 1.5 Pro API"]:::db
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
    UI->>API: POST /api/v1/auth/register (RegisterDTO)
    API->>Srv: Xử lý tạo mã OTP 6 số
    Srv->>DB: INSERT INTO verification_tokens (hash, expires_at: 300s)
    Srv->>Mail: Gửi email chứa OTP 6 số thực tế
    API-->>UI: 200 OK (OTP Sent)
    UI-->>User: Mở OTP Verification Modal (Countdown 300s)

    User->>UI: Nhập 6 số OTP
    UI->>API: POST /api/v1/auth/otp/verify (VerifyOtpDTO)
    API->>Srv: Xác thực hash OTP và hạn dùng
    Srv->>DB: UPDATE verification_tokens (is_consumed: true)
    Srv->>DB: INSERT INTO users (role: 'LEARNER', status: 'ACTIVE')
    Srv->>Srv: Ký Access Token (15m) + Refresh Token (7d)
    API-->>UI: 200 OK (JWT Tokens Payload)
    UI->>UI: Lưu Token vào LocalStorage & cập nhật AuthContext
    UI-->>User: Điều hướng vào Bản đồ Lộ trình Saga Map
```

---

### 2.2. Luồng Phiên Học 3 Bước (Unit Session Orchestrator Engine) · System Data Flows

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
    participant Cron as Auto-Downgrade Worker
    participant DB as PostgreSQL (orders, subscriptions)

    User->>UI: Chọn gói PRO 1 Năm (599,000đ) ➔ Bấm Thanh Toán
    UI->>API: POST /api/v1/payment/payos/create (planId: 2)
    API->>PayOS: Gọi SDK tạo link thanh toán VietQR động
    PayOS-->>API: Trả về mã QR kèm orderCode & amount
    API->>DB: INSERT INTO orders (order_code, amount, status: 'PENDING')
    API-->>UI: Trả về VietQR Checkout Modal
    UI-->>User: Hiển thị mã QR động kèm listener lắng nghe

    User->>Bank: Quét mã QR & chuyển khoản 599,000đ
    Bank->>PayOS: Giao dịch thành công tức thì
    PayOS->>API: Webhook POST /api/v1/payment/payos/webhook (Kèm HMAC Signature)
    API->>API: Kiểm tra chữ ký HMAC SHA256 với PAYOS_CHECKSUM_KEY
    API->>DB: BEGIN TRANSACTION
    API->>DB: UPDATE orders SET status = 'PAID'
    API->>DB: INSERT INTO subscriptions (plan: 'PRO', end_date: NOW() + 365 days)
    API->>DB: UPDATE users SET role = 'PRO_LEARNER'
    API->>DB: COMMIT TRANSACTION
    API-->>PayOS: 200 OK (Webhook Received)
    UI->>UI: Listener nhận trạng thái PAID ➔ Đóng Modal
    UI-->>User: Hiển thị màn hình Chúc mừng nâng cấp PRO thành công

    Note over Cron,DB: Vòng đời kết thúc sau 365 ngày (Background Cron Worker)
    Cron->>DB: Quét định kỳ lúc 00:00: SELECT WHERE end_date < NOW() AND status = 'ACTIVE'
    Cron->>DB: UPDATE subscriptions SET status = 'EXPIRED'
    Cron->>DB: UPDATE users SET role = 'LEARNER' (Hạ cấp về Free trung thực)
```

---

## 3. NGUYÊN TẮC BẢO TOÀN DỮ LIỆU & GIAO DỊCH (ACID INTEGRITY) · System Data Flows

1. **Transaction Atomic ($transaction)**:
   - Toàn bộ thao tác ghi nhận đơn hàng, kích hoạt quyền lợi, hoặc cập nhật phiên học liên đới từ 2 bảng trở lên bắt buộc thực thi qua `prisma.$transaction([ ... ])`.
   - Nếu bất kỳ câu lệnh nào thất bại, toàn bộ trạng thái CSDL lập tức rollback, không bao giờ phát sinh bản ghi mồ côi (orphaned records).
2. **Idempotency Key (Chống lặp giao dịch)**:
   - Các API nhạy cảm (Thanh toán, Webhook, Đánh giá SM-2) áp dụng cơ chế khóa Idempotency dựa trên `order_code` hoặc `idempotency_key` trong Redis/DB để loại bỏ hoàn toàn rủi ro bị gửi lặp request do trễ mạng.

---

## Smart Links · System Data Flows

- SM-2 cập nhật `ease_factor`, `interval_days`, `next_review_date`; unit 3 bước nạp từ mới vào hàng đợi SRS ([READ-IF: sửa thuật toán SM-2 hoặc lưu tiến độ unit] [[architecture/system-flows/unit-progress-and-srs-flow|unit-progress-and-srs-flow]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Schema chuẩn: 28 bảng Prisma chia 7 phân hệ (RBAC & AI, CRM, thuê bao PayOS, lộ trình, từ vựng, đề thi, tiến trình SM-2) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
