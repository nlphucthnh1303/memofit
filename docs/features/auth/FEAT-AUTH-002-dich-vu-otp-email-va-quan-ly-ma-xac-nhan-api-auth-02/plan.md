---
id: features-auth-feat-auth-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02-plan
layer: 2-spoke
keywords: ["FEAT-AUTH-002", "TASK-P1-02", "memofit-api", "password_resets", "system_configurations", "users", "/api/v1/auth/otp/send", "/api/v1/auth/otp/verify", "/api/v1/auth/otp", "dich", "otp", "email", "quan", "xac", "nhan", "api", "auth"]
related_code: ["memofit-api/src/services/otp.service.js", "memofit-api/src/services/email.service.js", "memofit-api/src/controllers/auth.controller.js", "memofit-api/src/routes/auth.route.js"]
ai_links:
  - target: "[[features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-002"
  - target: "[[features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AUTH-002"
---

# Implementation Plan: [FEAT-AUTH-002] - Dich vu OTP Email va Quan ly Ma Xac Nhan API-AUTH-02

- **Mã tính năng**: `FEAT-AUTH-002`
- **Task ID**: `TASK-P1-02`
- **Mục tiêu tính năng**: Dich vu OTP Email va Quan ly Ma Xac Nhan API-AUTH-02
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ONB-01 (phần tạo tài khoản), BR-SYS-03
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. OTP lưu bản rõ (`memofit-api/src/services/otp.service.js:95-103`), bộ đếm nhập sai nằm trong bộ nhớ tiến trình (`otp.service.js:23`), mất khi khởi động lại; endpoint OTP là công khai, không qua JWT/RBAC như sơ đồ mô tả; trường `otp`, không phải `otp_code`/`otpCode` (`validators/auth.validators.js:23-27`); ngưỡng OTP là biến môi trường `OTP_TTL_SECONDS`, `OTP_MAX_ATTEMPTS` (`.env.example` = 5), `OTP_RESEND_COOLDOWN_SECONDS`; lỗi không theo RFC 7807 (`utils/apiResponse.js:27-39`). Changelog ghi "PASS 100%" nhưng `memofit-api` không có bộ test (`package.json` script `test` rỗng), chưa có bằng chứng. Đã sửa tên file, endpoint, trường, bảng, khóa cấu hình.
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Logic sinh mã OTP ngẫu nhiên, giới hạn thời gian 5 phút, cơ chế rate limit và tích hợp dịch vụ SMTP nodemailer.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
- **Backend Pattern**: Factory Pattern (Email Templates), Service Pattern, Time-based Verification Token
- **Frontend Pattern**: N/A (Backend API)
- **Lý do lựa chọn & Cách áp dụng**: Tách biệt logic tạo mã OTP, template HTML email gửi thư và logic kiểm tra tính hợp lệ trong bảng password_resets.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
Triển khai chức năng `Dich vu OTP Email va Quan ly Ma Xac Nhan API-AUTH-02` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/otp.service.js` | Tạo mới | Sinh OTP 6 số, lưu bản rõ (chưa băm) vào bảng password_resets và kiểm tra hết hạn |
| `memofit-api/src/services/email.service.js` | Tạo mới | Gửi email OTP qua Nodemailer với HTML template tối giản |
| `memofit-api/src/controllers/auth.controller.js` | Sửa đổi | Thêm handler sendOtp và verifyOtp |
| `memofit-api/src/routes/auth.route.js` | Sửa đổi | Đăng ký router POST /api/v1/auth/otp/send và POST /api/v1/auth/otp/verify |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma
- **Tầng Dữ Liệu**: POST /api/v1/auth/otp/send (body: email, type) & POST /api/v1/auth/otp/verify (body: email, otp, type). Xuất hiện trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AUTH-002 Dich vu OTP Email va Quan ly Ma

- Đặc tả kỹ thuật FEAT-AUTH-002: endpoint `POST /api/v1/auth/otp/send`, `POST /api/v1/auth/otp/verify`; bảng `password_resets`, `system_configurations`, `users`; file chính `memofit-api/src/services/otp.service.js`, `memofit-api/src/services/email.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-002] [[features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/technical-spec|FEAT-AUTH-002 · technical-spec]]).
- Kiểm thử FEAT-AUTH-002: 10 test case `TC-FEAT-AUTH-002-01`…`TC-FEAT-AUTH-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AUTH-002] [[features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/test-spec|FEAT-AUTH-002 · test-spec]]).
- Lịch sử FEAT-AUTH-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/auth/FEAT-AUTH-002-dich-vu-otp-email-va-quan-ly-ma-xac-nhan-api-auth-02/changelog|FEAT-AUTH-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
