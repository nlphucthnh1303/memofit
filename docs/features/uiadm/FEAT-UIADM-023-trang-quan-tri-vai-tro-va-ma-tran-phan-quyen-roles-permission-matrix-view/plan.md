---
id: features-uiadm-feat-uiadm-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-023", "TASK-UIADM-23", "memofit-admin", "system_configurations", "/api/v1/admin/roles", "/api/v1/admin/roles/:id/permissions..", "/api/v1/rbac/roles", "/api/v1/rbac/permissions", "trang", "quan", "tri", "vai", "tro", "tran", "phan", "quyen", "roles", "permission", "matrix", "view"]
related_code: ["memofit-admin/src/app/components/rbac/permission-matrix.component.ts", "memofit-admin/src/app/components/rbac/permission-matrix.component.html"]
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
| `memofit-admin/src/app/components/rbac/permission-matrix.component.ts` | Tạo mới | Component ma trận phân quyền RBAC |
| `memofit-admin/src/app/components/rbac/permission-matrix.component.html` | Tạo mới | Template bảng ma trận checkbox CRUD gọn gàng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran
- **Tầng Trình Diễn**: Bảng ma trận có phân nhóm module rõ ràng, nút Lưu trên Header..
- **Tầng Logic & State**: GET /api/v1/admin/roles, PUT /api/v1/admin/roles/:id/permissions..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-023 Trang Quan Tri Vai Tro va Ma Tran

- Đặc tả kỹ thuật FEAT-UIADM-023: endpoint `GET /api/v1/admin/roles`, `PUT /api/v1/admin/roles/:id/permissions..`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/rbac/permission-matrix.component.ts`, `memofit-admin/src/app/components/rbac/permission-matrix.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-023] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/technical-spec|FEAT-UIADM-023 · technical-spec]]).
- Kiểm thử FEAT-UIADM-023: 10 test case `TC-FEAT-UIADM-023-01`…`TC-FEAT-UIADM-023-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-023] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/test-spec|FEAT-UIADM-023 · test-spec]]).
- Lịch sử FEAT-UIADM-023: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-023-trang-quan-tri-vai-tro-va-ma-tran-phan-quyen-roles-permission-matrix-view/changelog|FEAT-UIADM-023 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
