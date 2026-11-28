---
id: features-uiweb-feat-uiweb-023-trang-ho-so-ca-nhan-user-profile-account-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-023", "TASK-UIWEB-23", "memofit-web", "system_configurations", "/api/v1/users/me", "trang", "nhan", "user", "profile", "account", "view"]
related_code: ["memofit-web/src/features/profile/UserProfileView.tsx", "memofit-web/src/services/analyticsService.ts"]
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

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-SYS-01, BR-ONB-01, BR-ONB-02, BR-PAY-05, BR-PAY-08
> - Chênh lệch với đặc tả: OQ-01 đề xuất cho đổi hệ 2 / 4 kỹ năng trong Hồ sơ, màn chưa có. Hồ sơ không thay được Dashboard của BR-ONB-02 (không có mức hoàn thành theo Nền tảng và từng kỹ năng). Màn nhúng biểu đồ nhiệt (FEAT-UIWEB-024, ngoài phạm vi) và ghi Pro được "trợ lý chấm bài AI không giới hạn" (UserProfileView.tsx:222), trái BR-PAY-05 / BR-PAY-06.
> - Sai lệch với code: Dữ liệu lấy từ `GET /api/v1/users/me`, `/api/v1/analytics/streak`, `/api/v1/analytics/heatmap` (UserProfileView.tsx:58-64), không phải authStore hay `/api/v1/users/profile`. Không có ProfileHeaderCard / AccountActionsList, không có đổi tên, đổi mật khẩu, điều khoản; đăng xuất nằm ở Header và không hỏi xác nhận (Header.tsx:116-124). Trạng thái Pro tự tính từ `activeSubscription` (UserProfileView.tsx:114), khác nguồn `isPro` của Header (gameStore.ts:58-63). Trên điện thoại vào được qua nút Hồ sơ ở Header (Header.tsx:96-104). Đã sửa đường dẫn file, endpoint.
> - Điểm chờ chốt: OQ-01, OQ-05, OQ-06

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
- Tương tác với State Management: Lấy hồ sơ từ GET /api/v1/users/me (kèm studyGoals, activeSubscription), thống kê từ /api/v1/analytics/streak và /api/v1/analytics/heatmap; authStore chỉ dùng dự phòng tên / email.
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
| `memofit-web/src/features/profile/UserProfileView.tsx` | Đã có | Chữ cái đại diện, tên, email, ngày tham gia, mục tiêu, 4 ô thống kê, biểu đồ nhiệt, gói tài khoản, thông tin tài khoản |
| `memofit-web/src/services/analyticsService.ts` | Đã có | getUserProfile, getStreak, getHeatmap |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account
- **Tầng Trình Diễn**: Form đổi tên hiển thị modal gọn gàng, nút Đăng xuất có xác nhận trước khi thực hiện..
- **Tầng Logic & State**: Lấy hồ sơ từ GET /api/v1/users/me (kèm studyGoals, activeSubscription), thống kê từ /api/v1/analytics/streak và /api/v1/analytics/heatmap; authStore chỉ dùng dự phòng tên / email.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-023 Trang Ho So Ca Nhan User Profile Account

- Đặc tả kỹ thuật FEAT-UIWEB-023: endpoint `GET /api/v1/users/me`, `GET /api/v1/analytics/streak`, `GET /api/v1/analytics/heatmap?year=YYYY`; bảng `users`, `user_study_goals`, `user_subscriptions`, `user_streak_history`; file chính `memofit-web/src/features/profile/UserProfileView.tsx`, `memofit-web/src/services/analyticsService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-023] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/technical-spec|FEAT-UIWEB-023 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-023: 10 test case `TC-FEAT-UIWEB-023-01`…`TC-FEAT-UIWEB-023-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-023] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/test-spec|FEAT-UIWEB-023 · test-spec]]).
- Lịch sử FEAT-UIWEB-023: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-023-trang-ho-so-ca-nhan-user-profile-account-view/changelog|FEAT-UIWEB-023 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
