---
id: features-uiweb-feat-uiweb-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-003", "TASK-UIWEB-03", "memofit-web", "system_configurations", "/api/v1/auth/otp/verify", "/api/v1/auth/otp/send", "man", "hinh", "nhap", "otp", "kich", "hoat", "verification", "modal"]
related_code: ["memofit-web/src/features/auth/OtpVerificationModal.tsx", "memofit-web/src/services/authService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-003"
  - target: "[[features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-003"
---

# Implementation Plan: [FEAT-UIWEB-003] - Man hinh Nhap OTP 6 So Kich Hoat OTP Verification Modal

- **Mã tính năng**: `FEAT-UIWEB-003`
- **Task ID**: `TASK-UIWEB-03`
- **Mục tiêu tính năng**: Man hinh Nhap OTP 6 So Kich Hoat OTP Verification Modal
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ONB-01
> - Chênh lệch với đặc tả: Không.
> - Sai lệch với code: Không có OtpVerificationView / OtpInput / useCountdown; màn thật là `features/auth/OtpVerificationModal.tsx`. Không hỗ trợ dán chuỗi 6 số (mỗi ô chỉ giữ ký tự cuối, OtpVerificationModal.tsx:62-73) và không tự nộp khi đủ 6 số. Nút "Gửi lại mã" khóa 60 giây chứ không suốt 5 phút (OtpVerificationModal.tsx:105-117,165). Xác thực REGISTER thành công thì API trả token, web đăng nhập ngay và mở khảo sát (OtpVerificationModal.tsx:92-96, App.tsx:70-73), không chuyển sang Đăng nhập như test-spec cũ ghi. Đã sửa đường dẫn file, endpoint, kịch bản test-spec mục 5.2.
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: 6 ô input số nhập mã OTP kích hoạt tài khoản: tự động nhảy focus, hỗ trợ paste chuỗi 6 số, đếm ngược 5 phút, nút gửi lại mã.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
- **Frontend Pattern**: Composite Input Pattern, Clipboard Parser Hook, Countdown Timer Hook
- **Lý do lựa chọn & Cách áp dụng**: Tạo trải nghiệm xác thực êm ái, người dùng có thể paste mã từ email và tự động submit ngay khi điền đủ 6 số.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Nhap OTP 6 So Kich Hoat OTP Verification Modal` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Ô input số dạng hộp vuông bo góc 8px, hiệu ứng focus ring thanh lịch, nút 'Gửi lại mã' bị disabled khi timer đang chạy..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
- Tương tác với State Management: OtpVerificationModal: 6 ô input, bấm "Xác nhận kích hoạt" -> authService.verifyOtp; REGISTER thành công -> authStore.setAuth -> mở khảo sát FEAT-UIWEB-006.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/auth/OtpVerificationModal.tsx` | Đã có | 6 ô nhập số tự nhảy ô, đếm ngược 5 phút, nút gửi lại khóa 60 giây |
| `memofit-web/src/services/authService.ts` | Đã có | verifyOtp, sendOtp |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat
- **Tầng Trình Diễn**: Ô input số dạng hộp vuông bo góc 8px, hiệu ứng focus ring thanh lịch, nút 'Gửi lại mã' bị disabled khi timer đang chạy..
- **Tầng Logic & State**: OtpVerificationModal: 6 ô input, bấm "Xác nhận kích hoạt" -> authService.verifyOtp; REGISTER thành công -> authStore.setAuth -> mở khảo sát FEAT-UIWEB-006.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-003 Man hinh Nhap OTP 6 So Kich Hoat

- Đặc tả kỹ thuật FEAT-UIWEB-003: endpoint `POST /api/v1/auth/otp/verify`, `POST /api/v1/auth/otp/send`; bảng `users`, `password_resets`; file chính `memofit-web/src/features/auth/OtpVerificationModal.tsx`, `memofit-web/src/services/authService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-003] [[features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/technical-spec|FEAT-UIWEB-003 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-003: 10 test case `TC-FEAT-UIWEB-003-01`…`TC-FEAT-UIWEB-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-003] [[features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/test-spec|FEAT-UIWEB-003 · test-spec]]).
- Lịch sử FEAT-UIWEB-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-003-man-hinh-nhap-otp-6-so-kich-hoat-otp-verification-modal/changelog|FEAT-UIWEB-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
