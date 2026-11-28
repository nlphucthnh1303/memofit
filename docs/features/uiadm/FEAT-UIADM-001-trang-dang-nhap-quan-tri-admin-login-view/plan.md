---
id: features-uiadm-feat-uiadm-001-trang-dang-nhap-quan-tri-admin-login-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-001", "TASK-UIADM-01", "memofit-admin", "system_configurations", "/api/v1/auth/admin/login", "/api/v1/dashboard/admin-summary", "trang", "dang", "nhap", "quan", "tri", "admin", "login", "view"]
related_code: ["memofit-admin/src/app/components/login/login.ts", "memofit-admin/src/app/components/login/login.html", "memofit-admin/src/app/guards/role-routes.ts", "memofit-admin/src/app/services/auth.service.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-001"
  - target: "[[features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-001"
---

# Implementation Plan: [FEAT-UIADM-001] - Trang Dang Nhap Quan Tri Admin Login View

- **Mã tính năng**: `FEAT-UIADM-001`
- **Task ID**: `TASK-UIADM-01`
- **Mục tiêu tính năng**: Trang Dang Nhap Quan Tri Admin Login View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-SYS-02
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: không có `POST /api/v1/auth/admin/login`; admin gọi `POST /api/auth/login` dùng chung với học viên (memofit-api/src/routes/auth.route.js:24, memofit-admin/src/app/services/auth.service.ts:68), API không chặn vai trò lúc đăng nhập, chỉ client chặn (memofit-admin/src/app/components/login/login.ts:44); không có OTP 2 bước cho SUPER_ADMIN (login.ts:65 luôn coi là đã xác thực, `/otp` chỉ phục vụ quên mật khẩu); không có `GET /dashboard/admin-summary` (memofit-api/src/routes/dashboard.route.js:6); vai trò `LEARNER / USER` sai, enum `user_role` là USER, PRO_USER, MODERATOR, ADMIN, SUPER_ADMIN (memofit-api/prisma/schema.prisma:45-51); technical-spec mục 2.2–2.4 là mẫu sinh tự động, lỗi thật có dạng `{success:false, error:{code,message}}` (memofit-api/src/utils/apiResponse.js:27-35); changelog 2026-11-15 ghi Completed, build 100% nhưng chưa có bằng chứng chạy
> - Điểm chờ chốt: OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Cổng đăng nhập an toàn cho quản trị viên và nhân viên: Email, Mật khẩu, bảo vệ route bằng `authGuard` theo vai trò; chưa có xác thực 2 bước.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
- **Frontend Pattern**: Angular Reactive Forms, Signals Auth Store, Clean Enterprise Login Layout
- **Lý do lựa chọn & Cách áp dụng**: Bảo mật tài khoản quản trị cao cấp, xác thực token JWT và lưu trữ an toàn.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Dang Nhap Quan Tri Admin Login View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Cấm tuyệt đối helperText. Nút đăng nhập hiển thị spinner khi đang gửi request..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
- Tương tác với State Management: LoginForm: email, password -> `POST /api/auth/login` -> kiểm tra vai trò ADMIN/SUPER_ADMIN/MODERATOR -> redirect `/dashboard` (`/dashboard/overview`).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/login/login.ts` | Hiện có | Form đăng nhập, kiểm tra vai trò staff ở client, lưu token |
| `memofit-admin/src/app/components/login/login.html` | Hiện có | Template form đăng nhập |
| `memofit-admin/src/app/guards/role-routes.ts` | Hiện có | Danh sách vai trò staff và tiền tố route được phép |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View
- **Tầng Trình Diễn**: Cấm tuyệt đối helperText. Nút đăng nhập hiển thị spinner khi đang gửi request..
- **Tầng Logic & State**: LoginForm: email, password -> `POST /api/auth/login` -> kiểm tra vai trò ADMIN/SUPER_ADMIN/MODERATOR -> redirect `/dashboard` (`/dashboard/overview`).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-001 Trang Dang Nhap Quan Tri Admin Login View

- Đặc tả kỹ thuật FEAT-UIADM-001: endpoint `POST /api/auth/login`; bảng `users`; file chính `memofit-admin/src/app/components/login/login.ts`, `memofit-admin/src/app/components/login/login.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-001] [[features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/technical-spec|FEAT-UIADM-001 · technical-spec]]).
- Kiểm thử FEAT-UIADM-001: 10 test case `TC-FEAT-UIADM-001-01`…`TC-FEAT-UIADM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-001] [[features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/test-spec|FEAT-UIADM-001 · test-spec]]).
- Lịch sử FEAT-UIADM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-001-trang-dang-nhap-quan-tri-admin-login-view/changelog|FEAT-UIADM-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
