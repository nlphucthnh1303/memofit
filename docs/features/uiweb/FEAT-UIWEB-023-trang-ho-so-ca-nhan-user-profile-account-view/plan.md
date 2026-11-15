---
id: features-uiweb-feat-uiweb-023-trang-ho-so-ca-nhan-user-profile-account-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-023", "TASK-UIWEB-23", "memofit-web", "system_configurations", "/api/v1/users/profile", "/api/v1/user-profiles/dashboard", "trang", "nhan", "user", "profile", "account", "view"]
related_code: ["memofit-web/src/features/profile/UserProfileView.tsx", "memofit-web/src/features/profile/ProfileHeaderCard.tsx", "memofit-web/src/features/profile/AccountActionsList.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-023"
  - target: "[[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-023"
---

# Implementation Plan: [FEAT-UIWEB-023] - Trang Ho So Ca Nhan User Profile Account View

- **Mã tính năng**: `FEAT-UIWEB-023`
- **Task ID**: `TASK-UIWEB-23`
- **Mục tiêu tính năng**: Trang Ho So Ca Nhan User Profile Account View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Hồ sơ cá nhân học viên: Avatar, tên hiển thị, email, ngày tham gia, quản lý gói cước đang dùng (Miễn phí / PRO) và nút Đăng xuất.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- **Frontend Pattern**: Profile Header Card, Account Settings List, Modal Confirmation
- **Lý do lựa chọn & Cách áp dụng**: Thiết kế sạch sẽ phong cách tài khoản Apple ID, quản lý thông tin an toàn.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Ho So Ca Nhan User Profile Account View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Form đổi tên hiển thị modal gọn gàng, nút Đăng xuất có xác nhận trước khi thực hiện..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- Tương tác với State Management: Lấy thông tin từ authStore (user profile, subscription status)..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/profile/UserProfileView.tsx` | Tạo mới | Trang hồ sơ cá nhân của học viên |
| `memofit-web/src/features/profile/ProfileHeaderCard.tsx` | Tạo mới | Card hiển thị avatar, tên, email và badge gói cước |
| `memofit-web/src/features/profile/AccountActionsList.tsx` | Tạo mới | Danh sách các nút: Đổi mật khẩu, Điều khoản, Đăng xuất |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- **Tầng Trình Diễn**: Form đổi tên hiển thị modal gọn gàng, nút Đăng xuất có xác nhận trước khi thực hiện..
- **Tầng Logic & State**: Lấy thông tin từ authStore (user profile, subscription status)..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account

- Đặc tả kỹ thuật FEAT-UIWEB-023: endpoint `GET /api/v1/users/profile`, `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/profile/UserProfileView.tsx`, `memofit-web/src/features/profile/ProfileHeaderCard.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-023] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/technical-spec|FEAT-UIWEB-023 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-023: 10 test case `TC-FEAT-UIWEB-023-01`…`TC-FEAT-UIWEB-023-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-023] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/test-spec|FEAT-UIWEB-023 · test-spec]]).
- Lịch sử FEAT-UIWEB-023: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/changelog|FEAT-UIWEB-023 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
