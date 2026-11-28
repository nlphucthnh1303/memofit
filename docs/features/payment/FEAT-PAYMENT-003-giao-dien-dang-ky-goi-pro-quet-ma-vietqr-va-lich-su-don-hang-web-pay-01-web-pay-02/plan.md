---
id: features-payment-feat-payment-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02-plan
layer: 2-spoke
keywords: ["FEAT-PAYMENT-003", "TASK-P5-06", "memofit-web", "system_configurations", "users", "/api/v1/payment/payos/create", "giao", "dien", "dang", "goi", "pro", "quet", "vietqr", "lich", "don", "hang", "web", "pay"]
related_code: ["memofit-web/src/features/payment/PaymentModal.tsx", "memofit-web/src/services/subscriptionService.ts"]
ai_links:
  - target: "[[features/payment/FEAT-PAYMENT-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-PAYMENT-003"
  - target: "[[features/payment/FEAT-PAYMENT-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-PAYMENT-003"
---

# Implementation Plan: [FEAT-PAYMENT-003] - Giao dien Dang ky Goi PRO Quet ma VietQR va Lich su Don hang WEB-PAY-01 WEB-PAY-02

- **Mã tính năng**: `FEAT-PAYMENT-003`
- **Task ID**: `TASK-P5-06`
- **Mục tiêu tính năng**: Giao dien Dang ky Goi PRO Quet ma VietQR va Lich su Don hang WEB-PAY-01 WEB-PAY-02
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-SYS-01, BR-LIM-04, BR-ADM-12, BR-LIM-03, BR-PAY-02, BR-PAY-05, BR-PAY-06
> - Chênh lệch với đặc tả: Không có ô nhập mã kích hoạt và không có đường xác nhận mô phỏng hoạt động được (BR-LIM-04, BR-ADM-12); bảng giá không thể hiện quyền lợi Free/Pro và hạn mức AI (BR-PAY-02..07); phụ thuộc cổng PayOS thật (OQ-19).
> - Sai lệch với code: Không có `PricingTable.tsx`, `VietQRModal.tsx`, `OrderHistory.tsx`, `/api/v1/client/payments/create-order`, `/api/v1/payment/payos/create`. Toàn bộ nằm trong `memofit-web/src/features/payment/PaymentModal.tsx`, gọi `/api/v1/subscriptions/plans`, `/checkout`, `/orders/my` (`src/services/subscriptionService.ts:46-66`); không có polling hay đếm ngược 15 phút. Nút "Tôi đã chuyển khoản" gửi `{ code: '00', orderCode }` không chữ ký tới `/subscriptions/webhook` (`PaymentModal.tsx:90-115`, `subscriptionService.ts:67-73`); SDK PayOS từ chối body thiếu `data`/`signature` nên nút này luôn nhận lỗi 400 (đọc code, chưa chạy thử). Mã QR không hiển thị vì API không trả `qrCode` (`PaymentModal.tsx:224-233`); nội dung chuyển khoản hiển thị `MEMOFIT{orderCode}` khác mô tả thật `Thanh toan {plan_code}` (`PaymentModal.tsx:245`, `memofit-api/src/services/subscription.service.js:116`). Trùng phạm vi FEAT-UIWEB-026. DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: OQ-19, OQ-17; mã kích hoạt thuộc FEAT-TOEIC-012

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bảng giá gói cước học viên, modal quét mã VietQR PayOS tự động nhận diện thanh toán thành công (Polling/Socket) và xem lịch sử đơn hàng.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Polling / Long Polling Hook, QR Modal Compound Pattern, Optimistic UI
- **Lý do lựa chọn & Cách áp dụng**: Học viên quét mã trên app ngân hàng, màn hình web tự động chuyển sang trang kích hoạt thành công tức thì.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
Triển khai chức năng `Giao dien Dang ky Goi PRO Quet ma VietQR va Lich su Don hang WEB-PAY-01 WEB-PAY-02` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/payment/PaymentModal.tsx` | Hiện có | Modal gồm tab "Gói cước PRO" (chọn gói, tạo checkout, link cổng PayOS, nút xác nhận) và tab "Lịch sử đơn hàng" |
| `memofit-web/src/services/subscriptionService.ts` | Hiện có | Gọi `/api/v1/subscriptions/plans`, `/checkout`, `/orders/my`, `/my`, `/webhook` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma
- **Tầng Dữ Liệu**: Gọi API GET /api/v1/subscriptions/plans, POST /api/v1/subscriptions/checkout, GET /api/v1/subscriptions/orders/my; chưa có API kiểm tra trạng thái một đơn. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-PAYMENT-003 Giao dien Dang ky Goi PRO Quet ma

- Đặc tả kỹ thuật FEAT-PAYMENT-003: endpoint `POST /api/v1/subscriptions/checkout`, `GET /api/v1/subscriptions/orders/my`; bảng `subscription_plans`, `subscription_orders`; file chính `memofit-web/src/features/payment/PaymentModal.tsx`, `memofit-web/src/services/subscriptionService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-PAYMENT-003] [[features/payment/FEAT-PAYMENT-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02/technical-spec|FEAT-PAYMENT-003 · technical-spec]]).
- Kiểm thử FEAT-PAYMENT-003: 10 test case `TC-FEAT-PAYMENT-003-01`…`TC-FEAT-PAYMENT-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-PAYMENT-003] [[features/payment/FEAT-PAYMENT-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02/test-spec|FEAT-PAYMENT-003 · test-spec]]).
- Lịch sử FEAT-PAYMENT-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/payment/FEAT-PAYMENT-003-giao-dien-dang-ky-goi-pro-quet-ma-vietqr-va-lich-su-don-hang-web-pay-01-web-pay-02/changelog|FEAT-PAYMENT-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
