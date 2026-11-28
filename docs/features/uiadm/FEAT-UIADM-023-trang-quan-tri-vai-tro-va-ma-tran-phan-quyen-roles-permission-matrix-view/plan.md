---
id: features-uiadm-feat-uiadm-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-023", "TASK-UIADM-23", "memofit-admin", "system_configurations", "/api/v1/admin/roles", "/api/v1/admin/roles/:id/permissions..", "/api/v1/rbac/roles", "/api/v1/rbac/permissions", "trang", "quan", "tri", "vai", "tro", "tran", "phan", "quyen", "roles", "permission", "matrix", "view"]
related_code: ["memofit-admin/src/app/components/roles/roles.ts", "memofit-admin/src/app/components/roles/roles.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-023"
  - target: "[[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-023"
---

# Implementation Plan: [FEAT-UIADM-023] - Trang Quan Tri Vai Tro va Ma Tran Phan Quyen Roles Permission Matrix View

- **Mã tính năng**: `FEAT-UIADM-023`
- **Task ID**: `TASK-UIADM-23`
- **Mục tiêu tính năng**: Trang Quan Tri Vai Tro va Ma Tran Phan Quyen Roles Permission Matrix View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02, OQ-18
> - Chênh lệch với đặc tả: đặc tả chỉ nói biên tập viên và quản trị viên, chưa định nghĩa quyền (OQ-18); ma trận quyền động với vai trò Giáo viên, CSKH, Kế toán không có trong đặc tả.
> - Sai lệch với code: file thật `memofit-admin/src/app/components/roles/roles.ts` (route `/dashboard/roles`, `memofit-admin/src/app/app.routes.ts:46`); **ma trận không có hiệu lực**: `requirePermission` (`memofit-api/src/middleware/rbac.middleware.js:35`) không được route nào dùng, quyền thật do `requireRole(STAFF_ADMIN | STAFF_CONTENT)` theo enum `users.role` và tiền tố route ở `memofit-admin/src/app/guards/role-routes.ts:4-48`; tạo vai trò và lưu ma trận chỉ cho `SUPER_ADMIN` (`memofit-api/src/routes/rbac.route.js:22-23`) trong khi ADMIN vẫn vào được trang; module ma trận cố định USERS / VOCABULARY / ORDERS / CURRICULUM / AI_STUDIO (`roles.ts:38`); nút Lưu nằm trong modal, không ở Header. Endpoint `/api/v1/admin/roles...` trong plan có thật nhờ router được mount thêm ở `/admin` (`memofit-api/src/app.js:67`); Admin gọi `/api/rbac/...`. Changelog ghi "build thành công 100%" không có bằng chứng (đã đính chính).
> - Điểm chờ chốt: OQ-18, OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Giao diện phân quyền RBAC: Danh sách vai trò (`SUPER_ADMIN`, Giáo viên, CSKH, Kế toán), Ma trận checkbox phân quyền CRUD theo từng module tài nguyên, nút Lưu quyền trên Header.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- **Frontend Pattern**: Permission Matrix Grid, Checkbox Batch Selection, Action Header Pattern
- **Lý do lựa chọn & Cách áp dụng**: Quản trị quyền hạn bảo mật doanh nghiệp linh hoạt trên CSDL.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Vai Tro va Ma Tran Phan Quyen Roles Permission Matrix View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Bảng ma trận có phân nhóm module rõ ràng, nút Lưu trên Header..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- Tương tác với State Management: GET /api/v1/admin/roles, PUT /api/v1/admin/roles/:id/permissions..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/roles/roles.ts` | Đã có | Component ma trận phân quyền RBAC |
| `memofit-admin/src/app/components/roles/roles.html` | Đã có | Template bảng ma trận checkbox CRUD gọn gàng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- **Tầng Trình Diễn**: Bảng ma trận có phân nhóm module rõ ràng, nút Lưu trên Header..
- **Tầng Logic & State**: GET /api/v1/admin/roles, PUT /api/v1/admin/roles/:id/permissions..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran

- Đặc tả kỹ thuật FEAT-UIADM-023: endpoint `GET /api/v1/admin/roles`, `PUT /api/v1/admin/roles/:id/permissions` (bí danh của `/api/rbac/...`); bảng `admin_roles`, `admin_permissions`; file chính `memofit-admin/src/app/components/roles/roles.ts`, `memofit-admin/src/app/components/roles/roles.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-023] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/technical-spec|FEAT-UIADM-023 · technical-spec]]).
- Kiểm thử FEAT-UIADM-023: 10 test case `TC-FEAT-UIADM-023-01`…`TC-FEAT-UIADM-023-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-023] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/test-spec|FEAT-UIADM-023 · test-spec]]).
- Lịch sử FEAT-UIADM-023: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/changelog|FEAT-UIADM-023 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
