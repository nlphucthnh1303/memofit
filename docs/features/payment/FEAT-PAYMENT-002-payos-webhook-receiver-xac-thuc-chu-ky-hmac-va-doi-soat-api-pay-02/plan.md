---
id: features-payment-feat-payment-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02-plan
layer: 2-spoke
keywords: ["FEAT-PAYMENT-002", "TASK-P5-04", "memofit-api", "system_configurations", "users", "/api/v1/webhooks/payos", "/api/v1/payment/payos/webhook", "/api/v1/payment/payos/create", "payos", "webhook", "receiver", "xac", "thuc", "chu", "hmac", "doi", "soat", "api", "pay"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/services/payos.service.js", "memofit-api/src/controllers/subscription.controller.js", "memofit-api/src/routes/subscription.route.js"]
ai_links:
  - target: "[[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-PAYMENT-002"
  - target: "[[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-PAYMENT-002"
---

# Implementation Plan: [FEAT-PAYMENT-002] - PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02

- **Mã tính năng**: `FEAT-PAYMENT-002`
- **Task ID**: `TASK-P5-04`
- **Mục tiêu tính năng**: PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-LIM-04, BR-PAY-08, BR-ADM-12
> - Chênh lệch với đặc tả: Cổng PayOS thật (OQ-19). Giao dịch thất bại không đổi trạng thái đơn (chỉ trả `success: false`, `memofit-api/src/services/subscription.service.js:164-166`), không có trạng thái lệch tiền; gia hạn tạo thuê bao mới từ thời điểm thanh toán, không cộng ngày còn lại (BR-LIM-04).
> - Sai lệch với code: Không có `webhook.service.js`, `webhook.controller.js`, `webhook.routes.js`, `/api/v1/webhooks/payos`, `/api/v1/payment/payos/webhook`. Code thật: `POST /api/v1/subscriptions/webhook` công khai, không JWT (`src/routes/subscription.route.js:28`), chữ ký kiểm bằng SDK `payos.webhooks.verify` (`src/services/payos.service.js:25-27`); sai chữ ký hoặc lệch số tiền trả 400 `VALIDATION_ERROR` (`subscription.service.js:155-179`), không phải 401/422. Chống kích hoạt lặp bằng `updateMany` với `status != PAID` trong transaction (`subscription.service.js:189-217`). Không ghi `payment_transactions`. Đặt `role = PRO_USER` cả với tài khoản staff (`subscription.service.js:212-215`). Thời hạn lấy từ `subscription_plans.duration_days`, không cố định 365 ngày. DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Bảo mật tài chính cao cấp: tiếp nhận Webhook PayOS, xác thực chữ ký HMAC-SHA256, kích hoạt gói PRO trong DB Transaction đảm bảo Idempotency.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- **Backend Pattern**: Strategy Pattern, Idempotency Pattern, Transactional Unit of Work (Prisma $transaction)
- **Frontend Pattern**: N/A (Backend Webhook Receiver)
- **Lý do lựa chọn & Cách áp dụng**: Ngăn chặn gian lận giả mạo webhook và đảm bảo một giao dịch không bị kích hoạt lặp lại hai lần.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
Triển khai chức năng `PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/subscription.service.js` | Hiện có | `handlePayOSWebhook`: kiểm chữ ký, khớp số tiền, chuyển đơn `PAID`, tạo `user_subscriptions`, đặt `role = PRO_USER` trong `$transaction` |
| `memofit-api/src/services/payos.service.js` | Hiện có | `verifyPaymentWebhook` gọi `payos.webhooks.verify` |
| `memofit-api/src/routes/subscription.route.js` | Hiện có | `POST /api/v1/subscriptions/webhook` (không auth) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- **Tầng Dữ Liệu**: POST /api/v1/subscriptions/webhook (nhận payload PayOS, không JWT). Có trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

- Đặc tả kỹ thuật FEAT-PAYMENT-002: endpoint `POST /api/v1/subscriptions/webhook`; bảng `subscription_orders`, `user_subscriptions`, `users`; file chính `memofit-api/src/services/subscription.service.js`, `memofit-api/src/services/payos.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-PAYMENT-002] [[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/technical-spec|FEAT-PAYMENT-002 · technical-spec]]).
- Kiểm thử FEAT-PAYMENT-002: 10 test case `TC-FEAT-PAYMENT-002-01`…`TC-FEAT-PAYMENT-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-PAYMENT-002] [[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/test-spec|FEAT-PAYMENT-002 · test-spec]]).
- Lịch sử FEAT-PAYMENT-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/payment/FEAT-PAYMENT-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02/changelog|FEAT-PAYMENT-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
