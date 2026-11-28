---
id: features-payment-feat-payment-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01-plan
layer: 2-spoke
keywords: ["FEAT-PAYMENT-001", "TASK-P5-03", "memofit-api", "subscription_orders", "system_configurations", "users", "/api/v1/client/payments/create-order", "/api/v1/payment/payos/create", "tich", "hop", "khoi", "tao", "cong", "thanh", "toan", "vietqr", "payos", "api", "pay"]
related_code: ["memofit-api/src/services/payos.service.js", "memofit-api/src/services/subscription.service.js", "memofit-api/src/controllers/subscription.controller.js", "memofit-api/src/routes/subscription.route.js"]
ai_links:
  - target: "[[features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-PAYMENT-001"
  - target: "[[features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-PAYMENT-001"
---

# Implementation Plan: [FEAT-PAYMENT-001] - Tich hop Khoi tao Cong Thanh toan VietQR PayOS API-PAY-01

- **Mã tính năng**: `FEAT-PAYMENT-001`
- **Task ID**: `TASK-P5-03`
- **Mục tiêu tính năng**: Tich hop Khoi tao Cong Thanh toan VietQR PayOS API-PAY-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-LIM-04, BR-ADM-12, BR-PAY-01, BR-PAY-08
> - Chênh lệch với đặc tả: Đặc tả chỉ yêu cầu Sandbox hoặc mô phỏng xác nhận thanh toán / mã kích hoạt từ Admin; tài liệu và code tích hợp cổng PayOS thật, không có đường mô phỏng hay mã kích hoạt (BR-LIM-04, BR-ADM-12). DTO cũ nêu `PRO_LIFETIME` (gói vĩnh viễn), trái mô hình hết hạn BR-PAY-08 (OQ-17).
> - Sai lệch với code: Không có `order.service.js`, `payment.controller.js`, `payment.routes.js`, `/api/v1/client/payments/create-order`, `/api/v1/payment/payos/create`, bảng `orders`, khóa `PRO_SUBSCRIPTION_DAYS`. Code thật: `POST /api/v1/subscriptions/checkout` body `{ planId: number, clientUrl? }` (`memofit-api/src/routes/subscription.route.js:35`), `src/services/subscription.service.js:92-151`, `src/services/payos.service.js:13-23`, bảng `subscription_orders`. Response không có `qrCode`, `status`, `expiresAt` (`subscription.service.js:139-150`). Không chặn mua gói đã tắt (`subscription.service.js:96-102`). Thiếu `PAYOS_*` hoặc `CLIENT_URL` thì API không khởi động (`payos.service.js:7-9`, `subscription.service.js:7-10`). DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: OQ-19, OQ-17; mã kích hoạt và thanh toán mô phỏng thuộc FEAT-TOEIC-012

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Tích hợp cổng thanh toán VietQR PayOS: tạo đơn hàng subscription_orders, sinh mã order_code duy nhất và link thanh toán quét mã QR.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
- **Backend Pattern**: Gateway / Adapter Pattern (PayOS Client), Builder Pattern (Payment Link Builder)
- **Frontend Pattern**: N/A (Backend Payment Gateway)
- **Lý do lựa chọn & Cách áp dụng**: Đóng gói toàn bộ logic gọi SDK PayOS thành Payment Gateway chuẩn mực, dễ kiểm thử và đối soát.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
Triển khai chức năng `Tich hop Khoi tao Cong Thanh toan VietQR PayOS API-PAY-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/payos.service.js` | Hiện có | SDK `@payos/node` 2.x: `createPaymentLink`, `verifyPaymentWebhook` |
| `memofit-api/src/services/subscription.service.js` | Hiện có | `createCheckoutSession`: tạo `order_code`, gọi PayOS rồi ghi `subscription_orders` trạng thái `PENDING` |
| `memofit-api/src/controllers/subscription.controller.js` | Hiện có | Handler `checkout` |
| `memofit-api/src/routes/subscription.route.js` | Hiện có | `POST /api/v1/subscriptions/checkout` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR
- **Tầng Dữ Liệu**: POST /api/v1/subscriptions/checkout (body: planId, clientUrl tùy chọn). Có trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-PAYMENT-001 Tich hop Khoi tao Cong Thanh toan VietQR

- Đặc tả kỹ thuật FEAT-PAYMENT-001: endpoint `POST /api/v1/subscriptions/checkout`; bảng `subscription_orders`, `subscription_plans`; file chính `memofit-api/src/services/payos.service.js`, `memofit-api/src/services/subscription.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-PAYMENT-001] [[features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/technical-spec|FEAT-PAYMENT-001 · technical-spec]]).
- Kiểm thử FEAT-PAYMENT-001: 10 test case `TC-FEAT-PAYMENT-001-01`…`TC-FEAT-PAYMENT-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-PAYMENT-001] [[features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/test-spec|FEAT-PAYMENT-001 · test-spec]]).
- Lịch sử FEAT-PAYMENT-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/payment/FEAT-PAYMENT-001-tich-hop-khoi-tao-cong-thanh-toan-vietqr-payos-api-pay-01/changelog|FEAT-PAYMENT-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
