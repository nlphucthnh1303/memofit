---
id: features-auth-feat-auth-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02-technical-spec
layer: 2-spoke
keywords: ["FEAT-AUTH-005", "TASK-P1-07", "memofit-web", "system_configurations", "users", "/api/v1/auth/otp/verify", "/api/v1/auth/otp", "giao", "dien", "luong", "xac", "thuc", "hoc", "vien", "react", "web", "auth"]
related_code: ["memofit-web/src/features/auth/AuthModal.tsx", "memofit-web/src/features/auth/OtpVerificationStep.tsx", "memofit-web/src/stores/authStore.ts"]
ai_links: []
---

# Technical Specification: [FEAT-AUTH-005] - Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02

- **Mã tính năng**: `FEAT-AUTH-005`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`LOW`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02` (`FEAT-AUTH-005`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Factory Pattern (Email Templates), Service Pattern, Time-based Verification Token, Stateless JWT Guard.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `React Auth Context Provider, useAuth Hook`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/v1/auth/register` | Công khai | Tạo tài khoản trạng thái `PENDING_VERIFICATION` (không tự gửi OTP) |
| `POST` | `/api/v1/auth/otp/send` (alias `/send-register-otp`, `/send-forgot-otp`) | Công khai | Gửi OTP 6 số qua email (`type` = `REGISTER` / `RESET_PASSWORD`) |
| `POST` | `/api/v1/auth/otp/verify` (alias `/verify-otp`) | Công khai | Xác thực OTP; `REGISTER` kích hoạt tài khoản và trả token, `RESET_PASSWORD` trả `{ verified: true }` |
| `POST` | `/api/v1/auth/login` | Công khai | Đăng nhập, trả `user`, `accessToken`, `refreshToken` |
| `POST` | `/api/v1/auth/reset-password` | Công khai | Đặt lại mật khẩu bằng OTP `RESET_PASSWORD` |
| `GET` | `/api/v1/auth/me` | Bearer token | Thông tin tài khoản hiện tại |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

```typescript
export interface VerifyOtpRequestDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  email: string (format email, required);\n  otp: string (6 digits, required);\n  type: 'REGISTER' | 'RESET_PASSWORD'
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

```json
{
    "success": true,
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 101,
        "username": "learner",
        "email": "learner@memofit.vn",
        "role": "USER"
      }
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `400` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/otp-expired",
  "title": "Mã xác thực OTP đã hết hạn hoặc không tồn tại",
  "status": 400,
  "detail": "Mã OTP đã hết hiệu lực sau 300 giây. Vui lòng yêu cầu mã xác nhận mới.",
  "instance": "POST /api/v1/auth/otp/verify",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên / User
    participant UI as Presentation (React Auth Component (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as AuthService & OTPService
    participant DB as PostgreSQL (users, password_resets)

    Actor->>UI: Thao tác giao diện [Giao dien va Luong Xac thuc Hoc vien React WEB-AUTH-01 WEB-AUTH-02]
    UI->>Guard: Gửi Request HTTP kèm JWT Bearer Token
    Note over Guard: Xác thực JWT & Kiểm tra RBAC Matrix Guard
    Guard->>Guard: Kiểm định schema DTO với Zod Validator
    Guard->>Service: Chuyển tiếp DTO hợp lệ vào Service Layer
    Service->>DB: Thực thi truy vấn dữ liệu ($transaction)
    Note over DB: Ghi nhận bản ghi thực tế, kiểm tra tính toàn vẹn khóa ngoại
    DB-->>Service: Trả về tập kết quả dữ liệu từ PostgreSQL
    Service->>Service: Serialize dữ liệu theo DTO Envelope Chuẩn
    Service-->>UI: Response JSON (HTTP 200/201)
    UI-->>Actor: Cập nhật trạng thái giao diện & Thông báo thành công
```

---

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Chuỗi kết nối CSDL PostgreSQL truy vấn bảng users và password_resets |
| `JWT_SECRET` | `memofit-api` | `String` | Có (Secret) | `memofit_ultra_secret_key_32chars` | Khóa bí mật ký phát Access Token (HMAC SHA256) |
| `JWT_EXPIRES_IN` | `memofit-api` | `String` | Có | `1d` | Thời hạn hiệu lực của Access Token |
| `REFRESH_TOKEN_SECRET` | `memofit-api` | `String` | Có (Secret) | `memofit_refresh_secret_key_32chars` | Khóa ký phát Refresh Token độc lập |
| `REFRESH_TOKEN_EXPIRES_IN` | `memofit-api` | `String` | Có | `30d` | Thời hạn hiệu lực của Refresh Token |
| `EMAIL_USER` | `memofit-api` | `Email` | Có (Secret) | `noreply.memofit@gmail.com` | Tài khoản hòm thư gửi mã OTP |
| `EMAIL_PASS` | `memofit-api` | `String` | Có (Secret) | `xxxx yyyy zzzz wwww` | Mật khẩu ứng dụng SMTP Nodemailer |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `OTP_TTL_SECONDS` (biến môi trường, không nằm trong `system_configurations`) | `Integer` | `300` | Thời hạn tồn tại của mã OTP xác thực (5 phút) |
| `OTP_MAX_ATTEMPTS` (biến môi trường; `.env.example` đặt `5`) | `Integer` | `5` | Số lần nhập sai OTP tối đa trước khi phải yêu cầu mã mới |
| `OTP_RESEND_COOLDOWN_SECONDS` (biến môi trường) | `Integer` | `60` | Thời gian chờ tối thiểu giữa hai lần gửi OTP |

---

## Smart Links · FEAT-AUTH-005 Giao dien va Luong Xac thuc Hoc vien

- Kiểm thử FEAT-AUTH-005: 10 test case `TC-FEAT-AUTH-005-01`…`TC-FEAT-AUTH-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/test-spec|FEAT-AUTH-005 · test-spec]]).
- Lịch sử FEAT-AUTH-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/auth/FEAT-AUTH-005-giao-dien-va-luong-xac-thuc-hoc-vien-react-web-auth-01-web-auth-02/changelog|FEAT-AUTH-005 · changelog]]).
- Bảng dữ liệu FEAT-AUTH-005: `users`, `password_resets` thuộc schema Prisma hiện tại (36 bảng; tài liệu dưới đây còn ghi 28) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
