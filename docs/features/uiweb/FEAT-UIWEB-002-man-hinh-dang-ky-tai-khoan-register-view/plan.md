---
id: features-uiweb-feat-uiweb-002-man-hinh-dang-ky-tai-khoan-register-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-002", "TASK-UIWEB-02", "memofit-web", "system_configurations", "/api/v1/auth/register", "/api/v1/auth/otp/send", "man", "hinh", "dang", "tai", "khoan", "register", "view"]
related_code: ["memofit-web/src/features/auth/RegisterModal.tsx", "memofit-web/src/services/authService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-002"
  - target: "[[features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-002"
---

# Implementation Plan: [FEAT-UIWEB-002] - Man hinh Dang ky Tai khoan Register View

- **Mã tính năng**: `FEAT-UIWEB-002`
- **Task ID**: `TASK-UIWEB-02`
- **Mục tiêu tính năng**: Man hinh Dang ky Tai khoan Register View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ONB-01, BR-SYS-01
> - Chênh lệch với đặc tả: Không. Đặc tả không quy định trường của form đăng ký.
> - Sai lệch với code: Không có RegisterView / RegisterForm / useRegisterValidation; màn thật là `features/auth/RegisterModal.tsx`. Form có Tên hiển thị, Email, Mật khẩu (≥ 6 ký tự), không có ô Xác nhận mật khẩu như File Matrix cũ ghi (RegisterModal.tsx:22-40). Sau `POST /api/v1/auth/register` web gọi tiếp `POST /api/v1/auth/otp/send` (RegisterModal.tsx:44-54). technical-spec chỉ liệt kê `GET /api/v1/user-profiles/dashboard` (không tồn tại). Changelog ghi "build thành công 100%" chưa có bằng chứng chạy. Đã sửa đường dẫn file và endpoint.
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Form đăng ký tài khoản học viên tối giản, Clean Form Labels, No unsolicited helperText, kiểm soát lỗi validation trực quan.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
- **Frontend Pattern**: Controlled Form Pattern, Custom Validation Hook, Framer Motion Form Shake
- **Lý do lựa chọn & Cách áp dụng**: Giữ form sạch sẽ tối đa, chỉ hiển thị thông báo lỗi khi người dùng nhập sai, hiệu ứng rung nhẹ khi submit lỗi.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Dang ky Tai khoan Register View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Tuyệt đối không có helperText dưới các ô input. Nhãn chỉ ghi 'Email', 'Mật khẩu', không có chú thích dạng (Bắt buộc)..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
- Tương tác với State Management: RegisterModal: handleSubmit -> authService.register -> authService.sendOtp(REGISTER) -> mở OtpVerificationModal.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/auth/RegisterModal.tsx` | Đã có | Modal đăng ký: Tên hiển thị, Email, Mật khẩu (tối thiểu 6 ký tự); gọi register rồi gửi OTP |
| `memofit-web/src/services/authService.ts` | Đã có | register, sendOtp |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View
- **Tầng Trình Diễn**: Tuyệt đối không có helperText dưới các ô input. Nhãn chỉ ghi 'Email', 'Mật khẩu', không có chú thích dạng (Bắt buộc)..
- **Tầng Logic & State**: RegisterModal: handleSubmit -> authService.register -> authService.sendOtp(REGISTER) -> mở OtpVerificationModal.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-002 Man hinh Dang ky Tai khoan Register View

- Đặc tả kỹ thuật FEAT-UIWEB-002: endpoint `POST /api/v1/auth/register`, `POST /api/v1/auth/otp/send`; bảng `users`, `password_resets`; file chính `memofit-web/src/features/auth/RegisterModal.tsx`, `memofit-web/src/services/authService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-002] [[features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/technical-spec|FEAT-UIWEB-002 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-002: 10 test case `TC-FEAT-UIWEB-002-01`…`TC-FEAT-UIWEB-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-002] [[features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/test-spec|FEAT-UIWEB-002 · test-spec]]).
- Lịch sử FEAT-UIWEB-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-002-man-hinh-dang-ky-tai-khoan-register-view/changelog|FEAT-UIWEB-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
