---
id: features-crm-feat-crm-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02-plan
layer: 2-spoke
keywords: ["FEAT-CRM-001", "TASK-P5-07", "memofit-admin", "system_configurations", "users", "/api/v1/users", "/api/v1/users/:id", "/api/v1/crm/learners", "/api/v1/crm/learners/:id/360", "crm", "quan", "tri", "hoc", "vien", "360", "adm", "user"]
related_code: ["memofit-admin/src/app/components/crm/users/users.ts", "memofit-admin/src/app/components/crm/user-detail/user-detail.ts", "memofit-admin/src/app/services/users.service.ts"]
ai_links:
  - target: "[[features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CRM-001"
  - target: "[[features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CRM-001"
---

# Implementation Plan: [FEAT-CRM-001] - CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02

- **Mã tính năng**: `FEAT-CRM-001`
- **Task ID**: `TASK-P5-07`
- **Mục tiêu tính năng**: CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-10, BR-ADM-12
> - Chênh lệch với đặc tả: BR-ADM-10 cần khóa/mở khóa tài khoản vi phạm: API có (`PUT /api/v1/users/:id` với `status` = `BANNED` · `memofit-api/src/routes/users.route.js:43`, `src/validators/admin.validators.js:142`) nhưng màn CRM không có thao tác khóa/mở (không component nào gọi `updateUser`) và API không lọc theo trạng thái. Chưa có kích hoạt gói thủ công hay mã kích hoạt từ hồ sơ học viên (BR-ADM-12). Phần "Hồ sơ 360°" thuộc OQ-19.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. Endpoint thật `GET /api/v1/users`, `GET /api/v1/users/:id` (STAFF_ADMIN), không có `/admin/users/:id/360`, `/crm/learners`; component thật `crm/users/users.ts`, `crm/user-detail/user-detail.ts`, service `users.service.ts` (còn gọi 2 endpoint không tồn tại `/users/:id/otp-verify-id`, `/users/:email/otp-verify-email` · `memofit-admin/src/app/services/users.service.ts:32-38`); tìm kiếm chỉ lọc ở client trên trang đầu tối đa 100 bản ghi (`crm/users/users.ts:62`, `memofit-api/src/utils/pagination.js:6`); không có bảng `crm_support_tickets`, `audit_logs`. Đã sửa tên file, endpoint, bảng, vai trò.
> - Điểm chờ chốt: OQ-19 (hướng xử lý: FEAT-TOEIC-012)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: CRM Quản trị học viên: danh sách khách hàng, tìm kiếm theo email/tên, lọc theo trạng thái (ACTIVE, BANNED), xem hồ sơ 360 độ (tiến độ học, streak, đơn hàng).

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Master-Detail Pattern, Profile Overview Facade, Angular Material Table
- **Lý do lựa chọn & Cách áp dụng**: Cung cấp bức tranh toàn cảnh 360 độ về học viên cho đội ngũ CSKH và Quản trị viên.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
Triển khai chức năng `CRM Quan tri Hoc vien va Ho so 360 Do ADM-USER-01 ADM-USER-02` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/crm/users/users.ts` | Tạo mới | Danh sách học viên kèm thanh filter và phân trang |
| `memofit-admin/src/app/components/crm/user-detail/user-detail.ts` | Tạo mới | Hồ sơ 360 độ: tiến trình học, lịch sử streak và gói cước |
| `memofit-admin/src/app/services/users.service.ts` | Tạo mới | Service gọi API CRM người dùng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so
- **Tầng Dữ Liệu**: GET /api/v1/users, GET /api/v1/users/:id. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CRM-001 CRM Quan tri Hoc vien va Ho so

- Đặc tả kỹ thuật FEAT-CRM-001: endpoint `GET /api/v1/users`, `GET /api/v1/users/:id`; bảng `system_configurations`, `users`; file chính `memofit-admin/src/app/components/crm/users/users.ts`, `memofit-admin/src/app/components/crm/user-detail/user-detail.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CRM-001] [[features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/technical-spec|FEAT-CRM-001 · technical-spec]]).
- Kiểm thử FEAT-CRM-001: 10 test case `TC-FEAT-CRM-001-01`…`TC-FEAT-CRM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CRM-001] [[features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/test-spec|FEAT-CRM-001 · test-spec]]).
- Lịch sử FEAT-CRM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/crm/FEAT-CRM-001-crm-quan-tri-hoc-vien-va-ho-so-360-do-adm-user-01-adm-user-02/changelog|FEAT-CRM-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
