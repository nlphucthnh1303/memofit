---
id: features-billing-feat-billing-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao-plan
layer: 2-spoke
keywords: ["FEAT-BILLING-001", "TASK-P5-01", "memofit-api", "subscription_plans", "system_configurations", "user_subscriptions", "users", "/api/v1/subscriptions/plans", "/api/v1/client/subscriptions/my-status.", "/api/v1/billing/plans", "/api/v1/billing/subscriptions", "api", "quan", "goi", "cuoc", "pro", "vong", "doi", "thue", "bao"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/services/subscriptionGuard.service.js", "memofit-api/src/controllers/subscription.controller.js", "memofit-api/src/routes/subscription.route.js"]
ai_links:
  - target: "[[features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-BILLING-001"
  - target: "[[features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-BILLING-001"
---

# Implementation Plan: [FEAT-BILLING-001] - API Quan ly Goi cuoc PRO va Vong doi Thue bao

- **Mã tính năng**: `FEAT-BILLING-001`
- **Task ID**: `TASK-P5-01`
- **Mục tiêu tính năng**: API Quan ly Goi cuoc PRO va Vong doi Thue bao
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-11, BR-PAY-01, BR-PAY-02, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-LIM-04
> - Chênh lệch với đặc tả: Gói chỉ có `duration_days`, giá, `features` dạng chữ: không có hạn mức lượt AI theo ngày/tháng và không có thời hạn "trọn khóa" (BR-ADM-11, OQ-17). Tài liệu cũ đặt `PRO_SUBSCRIPTION_DAYS = 365` chung cho mọi gói và `FREE_TIER_DAILY_VOCAB_LIMIT` (hạn mức từ/ngày cho Free không có trong BR-PAY-02). Không mô tả mô hình hạn mức AI: code dùng một quỹ chung `users.ai_credits_remaining` cho chấm bài, sinh bài khắc phục, và Pro không giới hạn, trái hạn mức tách theo tính năng của BR-PAY-05/06/07 (OQ-06). Gia hạn tạo thuê bao mới tính từ lúc thanh toán, không cộng ngày còn lại (BR-LIM-04).
> - Sai lệch với code: Không có `subscription-plan.service.js`, `user-subscription.service.js`, `subscription.routes.js`, `/api/v1/billing/*`, `/api/v1/client/subscriptions/my-status`, bảng `subscriptions`. Code thật: `memofit-api/src/routes/subscription.route.js:27-41`, `src/services/subscription.service.js`, `src/services/subscriptionGuard.service.js:4-19,63-66,106-134` (chưa commit), bảng `user_subscriptions`. `GET /api/v1/subscriptions/my` trả bản ghi `user_subscriptions` kèm `plan` hoặc `null` (`subscription.service.js:241-251`), không có lỗi 403 hết hạn. Gia hạn: `subscription.service.js:185-210`. DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: OQ-06, OQ-17; mô hình đích thuộc FEAT-TOEIC-012 (gói, hạn mức AI theo tính năng, hết hạn tự động)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản trị danh mục gói cước PRO (1 tháng, 1 năm), cấu hình giá tiền VND và vòng đời thuê bao học viên trong user_subscriptions.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
- **Backend Pattern**: State Machine Pattern (ACTIVE, EXPIRED, CANCELLED), Repository-Service Pattern
- **Frontend Pattern**: N/A (Backend Billing Service)
- **Lý do lựa chọn & Cách áp dụng**: Quản lý chặt chẽ trạng thái kích hoạt, gia hạn và hết hạn của thuê bao học viên.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
Triển khai chức năng `API Quan ly Goi cuoc PRO va Vong doi Thue bao` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/subscription.service.js` | Hiện có | CRUD subscription_plans (xóa = `is_active=false`), checkout, webhook kích hoạt, danh sách đơn/thuê bao, hàm hạ cấp hết hạn |
| `memofit-api/src/services/subscriptionGuard.service.js` | Hiện có (chưa commit) | `isPro`, quỹ lượt AI chung `ai_credits_remaining`, chặn nội dung `access_tier = PRO` |
| `memofit-api/src/controllers/subscription.controller.js` | Hiện có | Handlers gói cước, thuê bao của tôi, admin |
| `memofit-api/src/routes/subscription.route.js` | Hiện có | Routes /api/v1/subscriptions |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong
- **Tầng Dữ Liệu**: GET /api/v1/subscriptions/plans (công khai), GET /api/v1/subscriptions/my, GET /api/v1/subscriptions/orders/my, CRUD /api/v1/subscriptions/plans cho STAFF_ADMIN, GET /api/v1/toeic/access-context. Có trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-BILLING-001 API Quan ly Goi cuoc PRO va Vong

- Đặc tả kỹ thuật FEAT-BILLING-001: endpoint `GET /api/v1/subscriptions/plans`, `GET /api/v1/subscriptions/my`; bảng `subscription_plans`, `user_subscriptions`, `users`, `system_configurations`; file chính `memofit-api/src/services/subscription.service.js`, `memofit-api/src/services/subscriptionGuard.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-BILLING-001] [[features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/technical-spec|FEAT-BILLING-001 · technical-spec]]).
- Kiểm thử FEAT-BILLING-001: 10 test case `TC-FEAT-BILLING-001-01`…`TC-FEAT-BILLING-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-BILLING-001] [[features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/test-spec|FEAT-BILLING-001 · test-spec]]).
- Lịch sử FEAT-BILLING-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/billing/FEAT-BILLING-001-api-quan-ly-goi-cuoc-pro-va-vong-doi-thue-bao/changelog|FEAT-BILLING-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
