---
id: 02-features-feat-auth-001-xac-thuc-nguoi-dung-03-changelog
layer: 3-leaf
keywords: ["FEAT-AUTH-001", "memofit-api", "system_configurations", "users", "/api/auth/register", "/api/auth/verify-otp", "/api/auth/login", "/api/auth/forgot-password", "authentication"]
related_code: ["memofit-api"]
ai_links: []
---

# FEAT-AUTH-001 - Nhật Ký Thay Đổi (Changelog)

## [2026-10-25] - Khởi tạo & Hoàn thiện xác thực người dùng · FEAT-AUTH-001 Xác Thực Người Dùng
- Thiết lập endpoint `/api/auth/register`, `/api/auth/verify-otp`, `/api/auth/login`.
- Tích hợp Zod validation và mã hóa mật khẩu bcrypt.
- Cấu hình mailer gửi mã OTP kích hoạt tài khoản.
- Hoàn thiện UI đăng nhập, đăng ký và xác nhận mã OTP trên Angular 21.
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.
