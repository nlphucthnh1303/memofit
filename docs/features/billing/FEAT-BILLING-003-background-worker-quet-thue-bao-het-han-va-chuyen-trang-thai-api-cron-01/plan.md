---
id: features-billing-feat-billing-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01-plan
layer: 2-spoke
keywords: ["FEAT-BILLING-003", "TASK-P5-05", "memofit-api", "subscription_plans", "system_configurations", "user_subscriptions", "users", "/api/v1/billing/subscriptions/my", "background", "worker", "quet", "thue", "bao", "het", "han", "chuyen", "trang", "thai", "api", "cron"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/routes/subscription.route.js", "memofit-api/src/services/subscriptionGuard.service.js"]
ai_links:
  - target: "[[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-BILLING-003"
  - target: "[[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-BILLING-003"
---

# Implementation Plan: [FEAT-BILLING-003] - Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01

- **Mã tính năng**: `FEAT-BILLING-003`
- **Task ID**: `TASK-P5-05`
- **Mục tiêu tính năng**: Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-PAY-08, BR-LIM-04, BR-PAY-05
> - Chênh lệch với đặc tả: Không trái BR. Thiếu nêu rõ: giữ nguyên tiến độ, từ đã thuộc, bài đã chấm; áp lại hạn mức AI Free; không hạ vai trò staff khi hết hạn (BR-PAY-08).
> - Sai lệch với code: Không có `src/workers/subscription-expiry.worker.js`, `src/workers/index.js`, thư viện cron (không có trong `memofit-api/package.json`), endpoint `/api/v1/admin/workers/run-expiry`, cột `expires_at` (cột thật `end_date`). Hết hạn chỉ chạy khi admin bấm quét: `POST /api/v1/subscriptions/admin/cron-expire` (`memofit-api/src/routes/subscription.route.js:41`, `src/services/subscription.service.js:334-366`, nút ở `memofit-admin/src/app/components/billing/subscriptions/subscriptions.ts:63-81`). `isPro` vẫn đúng khi `role = PRO_USER` dù thuê bao quá hạn (`src/services/subscriptionGuard.service.js:63-66`), nên chưa có hạ quyền tự động; hàm hạ cấp đặt `role = USER` cả với staff (`subscription.service.js:357-362`). Không xóa dữ liệu học tập (khớp BR-PAY-08). DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: Không; lịch hết hạn tự động thuộc FEAT-TOEIC-012 và FEAT-TOEIC-003

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Worker chạy định kỳ hàng ngày (Cron Job): quét bảng user_subscriptions tìm các gói hết hạn và chuyển trạng thái sang EXPIRED.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- **Backend Pattern**: Scheduled Task / Cron Job Pattern, Batch Processing Pattern, Graceful Shutdown
- **Frontend Pattern**: N/A (Backend Background Worker)
- **Lý do lựa chọn & Cách áp dụng**: Tự động hóa hoàn toàn việc quản lý quyền hạn học viên, giải phóng công việc vận hành thủ công.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
Triển khai chức năng `Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/subscription.service.js` | Hiện có | `expireOverdueSubscriptions`: chuyển `ACTIVE` quá `end_date` sang `EXPIRED`, hạ `role` về `USER` khi không còn thuê bao khác |
| `memofit-api/src/routes/subscription.route.js` | Hiện có | `POST /api/v1/subscriptions/admin/cron-expire` (kích hoạt tay, STAFF_ADMIN) |
| `memofit-api/src/workers/subscription-expiry.worker.js` | Chưa có | Lịch chạy hằng ngày chưa được viết |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- **Tầng Dữ Liệu**: Chưa có node-cron; chỉ có endpoint kích hoạt thủ công POST /api/v1/subscriptions/admin/cron-expire cho STAFF_ADMIN (SUPER_ADMIN, ADMIN).
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

- Đặc tả kỹ thuật FEAT-BILLING-003: endpoint `POST /api/v1/subscriptions/admin/cron-expire`; bảng `user_subscriptions`, `users`; file chính `memofit-api/src/services/subscription.service.js`, `memofit-api/src/routes/subscription.route.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-BILLING-003] [[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/technical-spec|FEAT-BILLING-003 · technical-spec]]).
- Kiểm thử FEAT-BILLING-003: 10 test case `TC-FEAT-BILLING-003-01`…`TC-FEAT-BILLING-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-BILLING-003] [[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/test-spec|FEAT-BILLING-003 · test-spec]]).
- Lịch sử FEAT-BILLING-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/billing/FEAT-BILLING-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01/changelog|FEAT-BILLING-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
