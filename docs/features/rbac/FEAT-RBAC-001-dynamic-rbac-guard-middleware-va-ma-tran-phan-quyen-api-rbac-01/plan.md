---
id: features-rbac-feat-rbac-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01-plan
layer: 2-spoke
keywords: ["FEAT-RBAC-001", "TASK-P1-04", "memofit-api", "admin_permissions", "admin_roles", "system_configurations", "users", "/api/v1/admin/roles", "/api/v1/admin/roles/:id/permissions.", "/api/v1/rbac/roles/:roleId/permissions", "dynamic", "rbac", "guard", "middleware", "tran", "phan", "quyen", "api"]
related_code: ["memofit-api/src/middleware/rbac.middleware.js", "memofit-api/src/services/rbac.service.js", "memofit-api/src/controllers/rbac.controller.js", "memofit-api/src/routes/rbac.route.js"]
ai_links:
  - target: "[[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-RBAC-001"
  - target: "[[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-RBAC-001"
---

# Implementation Plan: [FEAT-RBAC-001] - Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01

- **Mã tính năng**: `FEAT-RBAC-001`
- **Task ID**: `TASK-P1-04`
- **Mục tiêu tính năng**: Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-SYS-02, BR-SYS-03, BR-PAY-01
> - Chênh lệch với đặc tả: Không trái BR. Đặc tả chỉ có 2 vai trò (biên tập viên, quản trị viên); seed tạo 5 vai trò động `SUPER_ADMIN`, `ADMIN`, `CONTENT_CREATOR`, `FINANCE_ADMIN`, `CUSTOMER_SUPPORT` (`memofit-api/prisma/seed_master.js:10-16`) không khớp enum `users.role`.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. `requirePermission` (`src/middleware/rbac.middleware.js:35`) không được route nào dùng; mọi route dùng `requireRole` theo enum `users.role` (`STAFF_ADMIN`, `STAFF_CONTENT` · `rbac.middleware.js:11-12`), nên ma trận `admin_permissions` không có hiệu lực; seed không tạo `admin_permissions` và không gán `role_id`. `users.role` còn gộp quyền lợi Pro (`PRO_USER`): thanh toán đặt `PRO_USER` và hết hạn đặt `USER` bất kể vai trò nhân viên (`services/subscription.service.js:214,360`). Không có cache, `RBAC_CACHE_TTL_SECONDS`, bảng `roles`/`user_roles`. Đã sửa tên file, bảng endpoint, DTO, bảng.
> - Điểm chờ chốt: OQ-18; đề xuất OQ mới: chọn một cơ chế phân quyền (enum `users.role` hay ma trận `admin_roles`) và tách quyền lợi Pro khỏi vai trò

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Phân quyền động dựa trên CSDL: bảng admin_roles, admin_permissions và users, kiểm tra quyền CRUD theo resource.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
- **Backend Pattern**: Chain of Responsibility (Middleware), Guard/Decorator Pattern, RBAC Matrix Pattern
- **Frontend Pattern**: N/A (Backend Security)
- **Lý do lựa chọn & Cách áp dụng**: Cho phép cấu hình quyền hạn linh hoạt trong CSDL mà không phải hardcode if/else role trong code.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
Triển khai chức năng `Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/middleware/rbac.middleware.js` | Tạo mới | Middleware requirePermission(module, action) kiểm tra DB (đã định nghĩa nhưng chưa route nào dùng; route đang dùng `requireRole` theo `users.role`) |
| `memofit-api/src/services/rbac.service.js` | Tạo mới | CRUD Roles, Permissions, gán ma trận quyền cho nhân viên |
| `memofit-api/src/controllers/rbac.controller.js` | Tạo mới | Endpoints quản lý Roles và Permissions |
| `memofit-api/src/routes/rbac.route.js` | Tạo mới | Routes /api/v1/rbac/roles và /api/v1/admin/roles (cùng một router), PUT /roles/:id/permissions |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan
- **Tầng Dữ Liệu**: GET /api/v1/admin/roles, POST /api/v1/admin/roles, PUT /api/v1/admin/roles/:id/permissions. Có Swagger specs.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

- Đặc tả kỹ thuật FEAT-RBAC-001: endpoint `GET /api/v1/admin/roles`, `POST /api/v1/admin/roles`; bảng `admin_permissions`, `admin_roles`, `system_configurations`; file chính `memofit-api/src/middleware/rbac.middleware.js`, `memofit-api/src/services/rbac.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-RBAC-001] [[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/technical-spec|FEAT-RBAC-001 · technical-spec]]).
- Kiểm thử FEAT-RBAC-001: 10 test case `TC-FEAT-RBAC-001-01`…`TC-FEAT-RBAC-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-RBAC-001] [[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/test-spec|FEAT-RBAC-001 · test-spec]]).
- Lịch sử FEAT-RBAC-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/changelog|FEAT-RBAC-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
