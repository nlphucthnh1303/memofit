---
id: features-uiweb-feat-uiweb-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-005", "TASK-UIWEB-05", "memofit-web", "system_configurations", "/api/v1/auth/reset-password", "/api/v1/auth/otp/send", "man", "hinh", "quen", "cap", "lai", "mat", "khau", "forgot", "reset", "password", "view"]
related_code: ["memofit-web/src/features/auth/ForgotPasswordModal.tsx", "memofit-web/src/services/authService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-005"
  - target: "[[features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-005"
---

# Implementation Plan: [FEAT-UIWEB-005] - Man hinh Quen va Cap Lai Mat Khau Forgot Reset Password View

- **Mã tính năng**: `FEAT-UIWEB-005`
- **Task ID**: `TASK-UIWEB-05`
- **Mục tiêu tính năng**: Man hinh Quen va Cap Lai Mat Khau Forgot Reset Password View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-SYS-01
> - Chênh lệch với đặc tả: Không.
> - Sai lệch với code: Không có ForgotPasswordView / SendResetOtpStep / ResetPasswordStep; màn thật là `features/auth/ForgotPasswordModal.tsx` (bước EMAIL → RESET, dòng 22). Endpoint thật là `POST /api/v1/auth/otp/send` rồi `POST /api/v1/auth/reset-password` (authService.ts:28-38), không có `/api/v1/auth/password/reset`. Thành công thì mở lại modal Đăng nhập (App.tsx:97-100). Đã sửa đường dẫn file và endpoint.
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Luồng 2 bước khôi phục mật khẩu: Bước 1 gửi OTP qua email -> Bước 2 nhập OTP và mật khẩu mới, giao diện thanh lịch.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
- **Frontend Pattern**: Multi-Step Flow Pattern, Stepper Indicator, AnimatePresence Slide
- **Lý do lựa chọn & Cách áp dụng**: Chuyển bước mượt mà không load lại trang, giữ email đã nhập để gửi kèm payload bước 2.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Quen va Cap Lai Mat Khau Forgot Reset Password View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Form tối giản, nút quay lại đăng nhập ở chân form..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
- Tương tác với State Management: Step state: 'EMAIL' (gửi OTP) -> 'RESET' (nhập OTP và mật khẩu mới). Quản lý qua local state trong ForgotPasswordModal.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/auth/ForgotPasswordModal.tsx` | Đã có | Hai bước EMAIL → RESET trong một modal |
| `memofit-web/src/services/authService.ts` | Đã có | sendOtp(RESET_PASSWORD), resetPassword |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau
- **Tầng Trình Diễn**: Form tối giản, nút quay lại đăng nhập ở chân form..
- **Tầng Logic & State**: Step state: 'EMAIL' (gửi OTP) -> 'RESET' (nhập OTP và mật khẩu mới). Quản lý qua local state trong ForgotPasswordModal.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-005 Man hinh Quen va Cap Lai Mat Khau

- Đặc tả kỹ thuật FEAT-UIWEB-005: endpoint `POST /api/v1/auth/otp/send`, `POST /api/v1/auth/reset-password`; bảng `users`, `password_resets`; file chính `memofit-web/src/features/auth/ForgotPasswordModal.tsx`, `memofit-web/src/services/authService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-005] [[features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/technical-spec|FEAT-UIWEB-005 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-005: 10 test case `TC-FEAT-UIWEB-005-01`…`TC-FEAT-UIWEB-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-005] [[features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/test-spec|FEAT-UIWEB-005 · test-spec]]).
- Lịch sử FEAT-UIWEB-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-005-man-hinh-quen-va-cap-lai-mat-khau-forgot-reset-password-view/changelog|FEAT-UIWEB-005 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
