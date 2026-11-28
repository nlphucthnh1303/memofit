---
id: 02-features-feat-auth-001-xac-thuc-nguoi-dung-01-plan
layer: 2-spoke
keywords: ["FEAT-AUTH-001", "memofit-api", "system_configurations", "users", "/api/auth/register", "/api/auth/verify-otp", "/api/auth/login", "/api/auth/forgot-password", "authentication"]
related_code: ["memofit-api"]
ai_links:
  - target: "[[02-features/feat-auth-001-xac-thuc-nguoi-dung/02-flow]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-001"
  - target: "[[02-features/feat-auth-001-xac-thuc-nguoi-dung/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AUTH-001"
---

# FEAT-AUTH-001 - Kế Hoạch Triển Khai: Xác Thực Người Dùng (Authentication)

> **Trạng thái:** COMPLETED  
> **Repository:** `memofit-api` & `memofit-admin` (tên cũ `back-end` & `front-end`)  
> **Ngày lập:** 2026-10-25

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ONB-01, BR-ADM-10, BR-SYS-03
> - Chênh lệch với đặc tả: Luồng đăng ký trong tài liệu dừng ở OTP/đăng nhập, không có bước thiết lập mục tiêu thi và chọn Hệ 2 / Hệ 4 kỹ năng mà BR-ONB-01 yêu cầu ngay lần đầu vào hệ thống. Tài liệu là bản cũ, nội dung trùng FEAT-AUTH-002/003/005.
> - Sai lệch với code: Trạng thái `COMPLETED` nhưng đã có code khác mô tả: không có `/api/auth/forgot-password` (thực tế `/send-forgot-otp`, `/otp/send` · `memofit-api/src/routes/auth.route.js:28-59`); `register` không gửi OTP (`auth.controller.js:7-42`); `memofit-admin` không có màn đăng ký; OTP lưu ở `password_resets`, ngưỡng OTP lấy từ biến môi trường (`otp.service.js:19-21`), không có `verification_tokens` hay khóa `system_configurations`; lỗi trả `{ success: false, error: { code, message } }` (`utils/apiResponse.js:27-39`), không theo RFC 7807 như `02-flow.md` mô tả. Đã sửa tên file, endpoint, envelope, bảng.
> - Điểm chờ chốt: OQ-01 (hướng xử lý: FEAT-TOEIC-011)

---

## 1. MỤC TIÊU & PHẠM VI NGHIỆP VỤ · FEAT-AUTH-001 Xác Thực Người Dùng
Cung cấp toàn bộ luồng đăng ký tài khoản, gửi và xác thực mã OTP 6 chữ số qua email, đăng nhập bảo mật cấp phát Access Token (JWT) và Refresh Token, đổi mật khẩu và khôi phục mật khẩu quên.

---

## 2. DANH SÁCH FILE LIÊN QUAN · FEAT-AUTH-001 Xác Thực Người Dùng
- **Backend:**
  - `src/routes/auth.route.js` [MODIFY]
  - `src/controllers/auth.controller.js` [MODIFY]
  - `src/middleware/auth.js` [MODIFY]
  - `src/validators/auth.validators.js` [MODIFY]
  - `src/services/email.service.js` [MODIFY]
- **Frontend:**
  - `src/app/services/auth.service.ts` [MODIFY]
  - `src/app/components/login/` [MODIFY]
  - `src/app/components/register/` [MODIFY] (không tồn tại trong `memofit-admin`; đăng ký học viên nằm ở `memofit-web/src/features/auth/RegisterModal.tsx`)
  - `src/app/components/authencation-otp/` [MODIFY]
  - `src/app/components/forgot-password/` [MODIFY]
  - `src/app/components/change-password/` [MODIFY]

---

## 3. THIẾT KẾ API & CONTRACTS · FEAT-AUTH-001 Xác Thực Người Dùng
- `POST /api/auth/register` — Đăng ký tài khoản (trạng thái `PENDING_VERIFICATION`); client gọi tiếp `POST /api/auth/otp/send` để nhận OTP
- `POST /api/auth/verify-otp` — Xác thực mã OTP kích hoạt tài khoản
- `POST /api/auth/login` — Đăng nhập bằng email/password, trả về Access Token & User Info
- `POST /api/auth/send-forgot-otp` (hoặc `POST /api/auth/otp/send` với `type=RESET_PASSWORD`) — Yêu cầu cấp mã OTP đặt lại mật khẩu
- `POST /api/auth/reset-password` — Đặt lại mật khẩu mới với OTP

### Chuẩn Envelope · FEAT-AUTH-001 Xác Thực Người Dùng
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "learner",
      "email": "user@example.com",
      "role": "USER",
      "isPro": false,
      "aiCreditsRemaining": 5
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  },
  "timestamp": "2026-11-27T00:00:00.000Z"
}
```

---

## 4. PHƯƠNG ÁN KỸ THUẬT & CORE RULES · FEAT-AUTH-001 Xác Thực Người Dùng
- **Zero-Comment Policy**: Toàn bộ code trong `auth.controller.js` và `auth.service.ts` tuân thủ nguyên tắc không bình luận.
- **Strict Naming**: camelCase cho các hàm xử lý (`handleLogin`, `verifyOtpCode`), PascalCase cho DTOs và Components.
- **Strict UI Control**: Giữ nguyên bố cục giao diện đăng nhập/đăng ký đã được xây dựng sẵn.

---

## 5. CÁC BƯỚC THỰC HIỆN · FEAT-AUTH-001 Xác Thực Người Dùng
1. Cấu hình JWT secret và thời gian hết hạn token.
2. Xây dựng middleware xác thực Bearer token.
3. Thiết lập Zod schemas kiểm tra định dạng email và mật khẩu tối thiểu 6 ký tự.
4. Tích hợp SMTP mailer gửi OTP với thời hạn hiệu lực 5 phút.
5. Kiểm thử luồng end-to-end từ Frontend đến Backend.

---

## Smart Links · FEAT-AUTH-001 Xác Thực Người Dùng

- Đặc tả kỹ thuật FEAT-AUTH-001: endpoint `POST /api/auth/register`, `POST /api/auth/verify-otp`; bảng `users`, `password_resets` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-001] [[02-features/feat-auth-001-xac-thuc-nguoi-dung/02-flow|FEAT-AUTH-001 · 02-flow]]).
- Kiểm thử FEAT-AUTH-001: 10 test case `TC-FEAT-AUTH-001-01`…`TC-FEAT-AUTH-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AUTH-001] [[02-features/feat-auth-001-xac-thuc-nguoi-dung/test-spec|FEAT-AUTH-001 · test-spec]]).
- Lịch sử FEAT-AUTH-001: trạng thái `COMPLETED`, cập nhật gần nhất 2026-10-25 ([AUTO-SKIP] [[02-features/feat-auth-001-xac-thuc-nguoi-dung/03-changelog|FEAT-AUTH-001 · 03-changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
