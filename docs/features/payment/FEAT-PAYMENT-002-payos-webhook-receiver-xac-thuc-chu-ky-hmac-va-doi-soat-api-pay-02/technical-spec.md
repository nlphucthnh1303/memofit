---
id: features-payment-feat-payment-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02-technical-spec
layer: 2-spoke
keywords: ["FEAT-PAYMENT-002", "TASK-P5-04", "memofit-api", "system_configurations", "users", "/api/v1/webhooks/payos", "/api/v1/payment/payos/webhook", "/api/v1/payment/payos/create", "payos", "webhook", "receiver", "xac", "thuc", "chu", "hmac", "doi", "soat", "api", "pay"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/services/payos.service.js", "memofit-api/src/controllers/subscription.controller.js", "memofit-api/src/routes/subscription.route.js"]
ai_links: []
---

# Technical Specification: [FEAT-PAYMENT-002] - PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02

- **Mã tính năng**: `FEAT-PAYMENT-002`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02` (`FEAT-PAYMENT-002`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: PayOS VietQR Payment Gateway, HMAC SHA256 Signature Verification, Webhook Idempotency Guard.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `POST /api/v1/subscriptions/webhook`, SDK `payos.webhooks.verify`; bảng `subscription_orders`, `user_subscriptions`, `users` (bảng `payment_transactions` có trong schema nhưng không được ghi).

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/v1/subscriptions/webhook` | Công khai, không JWT; xác thực chữ ký PayOS bằng SDK | Đơn khớp số tiền: `PAID`, tạo thuê bao `ACTIVE`, `role = PRO_USER`; sai chữ ký hoặc lệch tiền: 400 `VALIDATION_ERROR` |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

```typescript
export interface CreatePayOSOrderRequestDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  planId: string ('PRO_YEARLY' | 'PRO_LIFETIME', required);\n  returnUrl: string (URL, optional)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

```json
{
    "success": true,
    "data": {
      "orderCode": 892019,
      "amount": 599000,
      "checkoutUrl": "https://pay.payos.vn/web/892019",
      "qrCode": "00020101021238580010A000000727012800069704540114...",
      "status": "PENDING",
      "expiresAt": "2026-11-10T15:15:00.000Z"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `401` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/invalid-hmac-signature",
  "title": "Chữ ký số Webhook PayOS không hợp lệ",
  "status": 401,
  "detail": "Chữ ký HMAC SHA256 từ webhook không khớp với PAYOS_CHECKSUM_KEY. Yêu cầu bị từ chối.",
  "instance": "POST /api/v1/payment/payos/create",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên / PayOS Webhook
    participant UI as Presentation (VietQR Checkout Modal (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as subscription.service.js, payos.service.js
    participant DB as PostgreSQL (subscription_orders, user_subscriptions, users)

    Actor->>UI: Thao tác giao diện [PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02]
    UI->>Guard: Gửi Request HTTP kèm JWT Bearer Token
    Note over Guard: Webhook không qua JWT, RBAC hay Zod
    Guard->>Guard: Service kiểm chữ ký bằng payos.webhooks.verify
    Guard->>Service: Chuyển tiếp DTO hợp lệ vào Service Layer
    Service->>DB: Thực thi truy vấn dữ liệu ($transaction)
    Note over DB: Ghi nhận bản ghi thực tế, kiểm tra tính toàn vẹn khóa ngoại
    DB-->>Service: Trả về tập kết quả dữ liệu từ PostgreSQL
    Service->>Service: Serialize dữ liệu theo DTO Envelope Chuẩn
    Service-->>UI: Response JSON (HTTP 200/201)
    UI-->>Actor: Cập nhật trạng thái giao diện & Thông báo thành công
```

---

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `PAYOS_CLIENT_ID` | `memofit-api` | `String` | Có (Secret) | `c94e82aa-XXXX-XXXX-XXXX-XXXXXXXXXXXX` | Mã định danh ứng dụng PayOS; thiếu thì API dừng khi khởi động (`memofit-api/src/services/payos.service.js:7-9`) |
| `PAYOS_API_KEY` | `memofit-api` | `String` | Có (Secret) | `b214a123-XXXX-XXXX-XXXX-XXXXXXXXXXXX` | Khóa API tích hợp VietQR PayOS |
| `PAYOS_CHECKSUM_KEY` | `memofit-api` | `String` | Có (Secret) | `e439bb613511...` | Khóa kiểm chữ ký webhook (SDK `payos.webhooks.verify`) |
| `CLIENT_URL` | `memofit-api` | `URI` | Có | `http://localhost:5173` | Gốc `returnUrl`/`cancelUrl` cho PayOS; thiếu thì API dừng khi khởi động (`memofit-api/src/services/subscription.service.js:7-10`) |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu đơn hàng và kích hoạt thuê bao trong `$transaction` |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| Không có | - | - | Code không đọc khóa `PRO_SUBSCRIPTION_DAYS`; thời hạn kích hoạt lấy từ `subscription_plans.duration_days` của gói trong đơn (`memofit-api/src/services/subscription.service.js:185-187`) |

---

## Smart Links · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

- Kiểm thử FEAT-PAYMENT-002: 10 test case `TC-FEAT-PAYMENT-002-01`…`TC-FEAT-PAYMENT-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/test-spec|FEAT-PAYMENT-002 · test-spec]]).
- Lịch sử FEAT-PAYMENT-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/changelog|FEAT-PAYMENT-002 · changelog]]).
- Bảng dữ liệu FEAT-PAYMENT-002: `subscription_orders`, `subscription_plans`, `user_subscriptions`, `users` thuộc `memofit-api/prisma/schema.prisma` ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
