---
id: features-billing-feat-billing-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01-technical-spec
layer: 2-spoke
keywords: ["FEAT-BILLING-003", "TASK-P5-05", "memofit-api", "subscription_plans", "system_configurations", "user_subscriptions", "users", "/api/v1/billing/subscriptions/my", "background", "worker", "quet", "thue", "bao", "het", "han", "chuyen", "trang", "thai", "api", "cron"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/routes/subscription.route.js", "memofit-api/src/services/subscriptionGuard.service.js"]
ai_links: []
---

# Technical Specification: [FEAT-BILLING-003] - Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01

- **Mã tính năng**: `FEAT-BILLING-003`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01` (`FEAT-BILLING-003`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Subscription Lifecycle State Machine, Expiration Background Cron Worker.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `POST /api/v1/subscriptions/admin/cron-expire` (kích hoạt tay); chưa có node-cron hay BullMQ; bảng `user_subscriptions`, `users`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/v1/subscriptions/admin/cron-expire` | `STAFF_ADMIN` (SUPER_ADMIN, ADMIN) | Quét thuê bao `ACTIVE` có `end_date < now`, đặt `EXPIRED`, hạ `role` về `USER`; trả `{ expiredCount }` |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

```typescript
export interface GetMySubscriptionQueryDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  None (lấy userId trực tiếp từ JWT Bearer Token)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

```json
{
    "success": true,
    "data": {
      "plan": "PRO_YEARLY",
      "status": "ACTIVE",
      "startDate": "2026-11-10T15:00:00.000Z",
      "endDate": "2027-11-10T15:00:00.000Z",
      "daysRemaining": 365,
      "isAutoRenew": false
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `403` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/subscription-expired",
  "title": "Gói thuê bao PRO đã hết thời hạn sử dụng",
  "status": 403,
  "detail": "Tài khoản đã trở về gói Free. Vui lòng gia hạn gói PRO để tiếp tục truy cập tính năng nâng cao.",
  "instance": "GET /api/v1/billing/subscriptions/my",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin / Hệ Thống Cron
    participant UI as Presentation (Subscription Management View (memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as subscription.service.js (không có cron worker)
    participant DB as PostgreSQL (subscription_plans, user_subscriptions, users)

    Actor->>UI: Thao tác giao diện [Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01]
    UI->>Guard: Gửi Request HTTP kèm JWT Bearer Token
    Note over Guard: Xác thực JWT & Kiểm tra RBAC Matrix Guard
    Guard->>Guard: Kiểm định schema DTO với Zod Validator
    Guard->>Service: Chuyển tiếp DTO hợp lệ vào Service Layer
    Service->>DB: Thực thi truy vấn dữ liệu ($transaction)
    Note over DB: Ghi nhận bản ghi thực tế, kiểm tra tính toàn vẹn khóa ngoại
    DB-->>Service: Trả về tập kết quả dữ liệu từ PostgreSQL
    Service->>Service: Serialize dữ liệu theo DTO Envelope Chuẩn
    Service-->>UI: Response JSON (HTTP 200/201)
    UI-->>Actor: Cập nhật trạng thái giao diện & Thông báo thành công
```

---

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Quét các thuê bao hết hạn lúc 00:00 và cập nhật role người dùng |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `FREE_DAILY_AI_CREDITS` | `Integer` | `5` (mặc định khi thiếu) | Hiện trạng code: một quỹ lượt AI chung mỗi ngày cho tài khoản Free, Pro không giới hạn (`memofit-api/src/services/subscriptionGuard.service.js:4-19,106-134`); lệch BR-PAY-05/06/07, chờ OQ-06. Không có khóa `PRO_SUBSCRIPTION_DAYS`, `FREE_TIER_DAILY_VOCAB_LIMIT`; thời hạn gói lấy từ `subscription_plans.duration_days` |

---

## Smart Links · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

- Kiểm thử FEAT-BILLING-003: 10 test case `TC-FEAT-BILLING-003-01`…`TC-FEAT-BILLING-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/test-spec|FEAT-BILLING-003 · test-spec]]).
- Lịch sử FEAT-BILLING-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/changelog|FEAT-BILLING-003 · changelog]]).
- Bảng dữ liệu FEAT-BILLING-003: `user_subscriptions`, `users` thuộc `memofit-api/prisma/schema.prisma` ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
