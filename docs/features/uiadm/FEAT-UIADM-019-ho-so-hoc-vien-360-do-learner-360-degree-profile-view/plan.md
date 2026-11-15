---
id: features-uiadm-feat-uiadm-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-019", "TASK-UIADM-19", "memofit-admin", "system_configurations", "/api/v1/admin/users/:id/360", "/api/v1/admin/users/:id/status..", "/api/v1/crm/learners/:id/360", "/api/v1/dashboard/admin-summary", "hoc", "vien", "360", "learner", "degree", "profile", "view"]
related_code: ["memofit-admin/src/app/components/crm/learner-360-view.component.ts", "memofit-admin/src/app/components/crm/learner-360-view.component.html", "memofit-admin/src/app/components/crm/ban-user-dialog.component.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-019"
  - target: "[[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-019"
---

# Implementation Plan: [FEAT-UIADM-019] - Ho So Hoc Vien 360 Do Learner 360 Degree Profile View

- **Mã tính năng**: `FEAT-UIADM-019`
- **Task ID**: `TASK-UIADM-19`
- **Mục tiêu tính năng**: Ho So Hoc Vien 360 Do Learner 360 Degree Profile View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Hồ sơ học viên 360 độ: Thông tin tài khoản, Level CEFR đang học, lịch sử Streak 365 ngày, lịch sử các bài thi, danh sách đơn hàng đã mua, nút Khóa/Mở khóa tài khoản.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
- **Frontend Pattern**: Customer 360 Overview Pattern, Multi-Tab Detail View, Action Guard Dialog
- **Lý do lựa chọn & Cách áp dụng**: Cung cấp cái nhìn toàn diện về học viên cho đội ngũ CSKH và Admin xử lý hỗ trợ.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
Xây dựng giao diện thực tế hoàn chỉnh cho `Ho So Hoc Vien 360 Do Learner 360 Degree Profile View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút 'Khóa Tài Khoản' màu đỏ cảnh báo, bắt buộc xác nhận trước khi thực hiện..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
- Tương tác với State Management: GET /api/v1/admin/users/:id/360, PUT /api/v1/admin/users/:id/status..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/crm/learner-360-view.component.ts` | Tạo mới | Trang hồ sơ 360 độ của học viên |
| `memofit-admin/src/app/components/crm/learner-360-view.component.html` | Tạo mới | Layout 360: Thẻ tóm tắt thông tin bên trái, các Tabs chi tiết bên phải |
| `memofit-admin/src/app/components/crm/ban-user-dialog.component.ts` | Tạo mới | Dialog xác nhận khóa tài khoản có nhập lý do |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360
- **Tầng Trình Diễn**: Nút 'Khóa Tài Khoản' màu đỏ cảnh báo, bắt buộc xác nhận trước khi thực hiện..
- **Tầng Logic & State**: GET /api/v1/admin/users/:id/360, PUT /api/v1/admin/users/:id/status..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

- Đặc tả kỹ thuật FEAT-UIADM-019: endpoint `GET /api/v1/admin/users/:id/360`, `PUT /api/v1/admin/users/:id/status..`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/crm/learner-360-view.component.ts`, `memofit-admin/src/app/components/crm/learner-360-view.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-019] [[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/technical-spec|FEAT-UIADM-019 · technical-spec]]).
- Kiểm thử FEAT-UIADM-019: 10 test case `TC-FEAT-UIADM-019-01`…`TC-FEAT-UIADM-019-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-019] [[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/test-spec|FEAT-UIADM-019 · test-spec]]).
- Lịch sử FEAT-UIADM-019: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/changelog|FEAT-UIADM-019 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
