---
id: architecture-environment-variables-dictionary
layer: 3-leaf
keywords: ["env", "dictionary", "environment-variables-dictionary", "collections", "exams", "system_configurations", "users"]
related_code: ["memofit-api", "memofit-web", "memofit-admin"]
ai_links: []
---

# TỪ ĐIỂN BIẾN MÔI TRƯỜNG VÀ THAM SỐ CẤU HÌNH TOÀN CỤC (ENVIRONMENT VARIABLES DICTIONARY)

> **Mục tiêu**: Chuẩn hóa và giải nghĩa 100% các biến môi trường (`.env`) và bảng cấu hình động (`system_configurations`) trong cả 3 repository (`memofit-api`, `memofit-web`, `memofit-admin`).  
> **Nguyên tắc**: 12-Factor App (Config in Environment), Fail-Fast Bootstrap (dừng khởi động máy chủ nếu thiếu biến bắt buộc), Zero-Hardcode Policy.  
> **Tài liệu liên quan**: Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Lộ Trình WBS Mạng Nơ-ron

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả (mục 4 thiếu tham số hạn mức AI; phần biến môi trường là kỹ thuật)
> - Quy tắc liên quan: BR-PAY-05, BR-PAY-06, BR-ADM-11, BR-LIM-04
> - Chênh lệch với đặc tả: đặc tả cần hạn mức AI theo tính năng và gói (OQ-06 đề xuất lưu trong `system_configurations`); hiện chỉ có một khóa `FREE_DAILY_AI_CREDITS`, khóa này cũng không có trong bảng mục 4
> - Sai lệch với code: mục 4 liệt kê 7 khóa **không tồn tại** trong code/seed (`SM2_EASE_FACTOR_DEFAULT`, `SM2_EASE_FACTOR_MIN`, `FREE_TIER_DAILY_VOCAB_LIMIT`, `PRO_SUBSCRIPTION_DAYS`, `OTP_EXPIRATION_SECONDS`, `OTP_MAX_RETRY_ATTEMPTS`, `STREAK_RESET_GRACE_HOURS`); khóa thực tế: `FREE_DAILY_AI_CREDITS`, `SM2_MASTERED_INTERVAL_DAYS`, `SRS_MAX_INTERVAL_DAYS`, `DAILY_STUDY_TARGET_MINUTES`, `GEMINI_MODEL_DEFAULT`, `AI_PROMPT_TEMPLATES`, `PRISMA_POOL_SIZE`. Thiếu biến bắt buộc `OTP_TTL_SECONDS`, `OTP_MAX_ATTEMPTS`, `OTP_RESEND_COOLDOWN_SECONDS` (`memofit-api/src/services/email.service.js:25`, `otp.service.js:19-21`) và `VITE_PAYOS_CANCEL_URL` (`memofit-web/.env.example`). Đã sửa trong bài: tính bắt buộc của `JWT_EXPIRES_IN`/`REFRESH_TOKEN_EXPIRES_IN`, model Gemini mặc định, số bảng, các biến không được code đọc
> - Điểm chờ chốt: OQ-06

---

## 1. PHÂN HỆ BACKEND (`memofit-api`) · Env Dictionary

Tất cả các biến môi trường của `memofit-api` được lưu tại file `.env` ở thư mục gốc của repository `memofit-api/` và được load thông qua `dotenv` khi server khởi động.

### 1.1. Cấu Hình Máy Chủ & Môi Trường Chạy (Server & Runtime) · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `PORT` | Number | Không | `3000` | Cổng lắng nghe HTTP của máy chủ Express.js. Mặc định là 3000. |
| `NODE_ENV` | String | Có | `development` | Môi trường vận hành: `development`, `staging`, `production`, hoặc `test`. |
| `CLIENT_URL` | String (URL) | Có | `http://localhost:5173` | URL gốc của Web App React (`memofit-web`), dùng để cấp phép CORS và gắn redirect URL callback. |
| `ADMIN_URL` | String (URL) | Có | `http://localhost:4200` | URL gốc của Admin Portal Angular (`memofit-admin`), dùng để cấp phép CORS. |

### 1.2. Cơ Sở Dữ Liệu PostgreSQL & Prisma ORM · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | String (URI) | Có (Secret) | `postgresql://postgres:postgres@localhost:5432/memofit_db?schema=public` | Chuỗi kết nối CSDL PostgreSQL (36 model trong `schema.prisma`), phục vụ Prisma ORM và Prisma Migrations. |

### 1.3. Bảo Mật & Xác Thực (Authentication & Security) · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `JWT_SECRET` | String | Có (Secret) | `memofit_ultra_secret_key_change_in_production_32chars` | Khóa bí mật dùng để ký và giải mã Access Token (JWT Bearer Token, HMAC-SHA256). |
| `JWT_EXPIRES_IN` | String | Có (dừng khởi động nếu thiếu, `jwt.service.js:21`) | `1d` | Thời hạn hiệu lực của Access Token (ví dụ: `15m`, `1d`, `7d`). |
| `REFRESH_TOKEN_SECRET` | String | Có (Secret) | `memofit_refresh_secret_key_production_32chars` | Khóa bí mật dùng cho Refresh Token độc lập với Access Token. |
| `REFRESH_TOKEN_EXPIRES_IN` | String | Có (dừng khởi động nếu thiếu, `jwt.service.js:22`) | `30d` | Thời hạn sống của Refresh Token (không có giá trị mặc định trong code). |

### 1.4. Dịch Vụ Gửi Thư Điện Tử (SMTP / Email OTP) · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `EMAIL_HOST` | String | Không | `smtp.gmail.com` | Code hiện không đọc biến này: Nodemailer dùng `service: 'gmail'` (`email.service.js:26-27`). |
| `EMAIL_PORT` | Number | Không | `587` | Code hiện không đọc biến này (xem `EMAIL_HOST`). |
| `EMAIL_USER` | String (Email) | Có (Secret) | `noreply.memofit@gmail.com` | Tài khoản hòm thư gửi mã OTP xác nhận đăng ký và khôi phục mật khẩu. |
| `EMAIL_PASS` | String | Có (Secret) | `xxxx yyyy zzzz wwww` | Mật khẩu ứng dụng (Google App Password 16 chữ cái) hoặc API Secret của SendGrid/Amazon SES. |

### 1.5. Cổng Thanh Toán Trực Tuyến VietQR PayOS · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `PAYOS_CLIENT_ID` | String | Có (Secret) | `c94e82aa-XXXX-XXXX-XXXX-XXXXXXXXXXXX` | Mã định danh khách hàng cấp bởi cổng PayOS. |
| `PAYOS_API_KEY` | String | Có (Secret) | `b214a123-XXXX-XXXX-XXXX-XXXXXXXXXXXX` | Khóa API dùng để khởi tạo link thanh toán VietQR động. |
| `PAYOS_CHECKSUM_KEY` | String | Có (Secret) | `e439bb613511...` | Khóa bí mật đối soát chữ ký số HMAC-SHA256 của Webhook từ PayOS gửi về server. |

### 1.6. Trí Tuệ Nhân Tạo (Google Gemini Generative AI) · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `GEMINI_API_KEY` | String | Có (Secret) | `AIzaSyD-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX` | Khóa API Google Generative AI dùng để sinh câu hỏi trắc nghiệm, tạo thẻ từ vựng và chấm phát âm/ngữ pháp. |
| `GEMINI_MODEL_NAME` | String | Không | `gemini-2.5-flash` | Tên model Gemini chỉ định (mặc định trong code `gemini-2.5-flash`, `ai.service.js:5`). |

### 1.7. Lưu Trữ Tệp Tin Tĩnh (File Uploads & Media) · Env Dictionary

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu (Dev) | Mô Tả Kỹ Thuật & Phạm Vi Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `UPLOAD_DIR` | String | Không | `uploads/` | Code hiện không đọc biến này: thư mục cố định `memofit-api/uploads` (`upload.middleware.js:5`). |
| `MAX_FILE_SIZE_MB` | Number | Không | `10` | Code hiện không đọc biến này: giới hạn cố định 2 MB (`upload.middleware.js:42`). |

---

## 2. PHÂN HỆ FRONTEND WEB HỌC VIÊN (`memofit-web`) · Env Dictionary

Tất cả các biến client-side của `memofit-web` (Vite) bắt buộc phải có tiền tố `VITE_`:

| Tên Biến Môi Trường | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mô Tả Kỹ Thuật & Mục Đích Sử Dụng |
| :--- | :---: | :---: | :--- | :--- |
| `VITE_API_URL` | String (URL) | Có | `http://localhost:3000/api/v1` | Base URL của API Backend để React gọi qua Axios / Fetch. |
| `VITE_APP_ENV` | String | Không | `development` | Môi trường ứng dụng web (`development` / `production`). |
| `VITE_PAYOS_RETURN_URL` | String (URL) | Không | `http://localhost:5173/payment/success` | URL chuyển hướng học viên sau khi hoàn tất quét mã QR PayOS. |

---

## 3. PHÂN HỆ ADMIN QUẢN TRỊ VIÊN (`memofit-admin`) · Env Dictionary

Cấu hình của ứng dụng Angular 21 được nạp thông qua module `src/app/environments/environment.ts` (Dev) và `environment.prod.ts` (Prod):

| Thuộc Tính Cấu Hình | Kiểu Dữ Liệu | Giá Trị Mẫu (Dev) | Giá Trị Mẫu (Prod) | Mô Tả Kỹ Thuật |
| :--- | :---: | :--- | :--- | :--- |
| `production` | Boolean | `false` | `true` | Bật/tắt chế độ tối ưu hóa build Angular Production. |
| `apiUrl` | String (URL) | `http://localhost:3000/api` | `https://api.memofit.vn/api` | Base URL các dịch vụ quản trị (Auth, Users, Collections, Exams). |

---

## 4. BẢNG CẤU HÌNH ĐỘNG HỆ THỐNG TRONG CSDL (`system_configurations`) · Env Dictionary

Thay vì hardcode trong mã nguồn, các tham số nghiệp vụ biến động được lưu trữ tại bảng `system_configurations` trong PostgreSQL:

| Mã Cấu Hình (`config_key`) | Kiểu Dữ Liệu | Giá Trị Mặc Định | Mô Tả Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :--- | :--- |
| `SM2_EASE_FACTOR_DEFAULT` | Decimal | `2.5` | Hệ số Ease Factor khởi tạo ban đầu cho từ vựng mới theo thuật toán SuperMemo-2. |
| `SM2_EASE_FACTOR_MIN` | Decimal | `1.3` | Ngưỡng chặn dưới của Ease Factor để tránh khoảng cách ôn tập bị co về 0. |
| `FREE_TIER_DAILY_VOCAB_LIMIT` | Integer | `20` | Giới hạn số lượng thẻ từ vựng học viên gói Free được học mỗi ngày. |
| `PRO_SUBSCRIPTION_DAYS` | Integer | `365` | Số ngày hiệu lực của gói PRO sau khi kích hoạt thành công qua PayOS. |
| `OTP_EXPIRATION_SECONDS` | Integer | `300` | Thời hạn hiệu lực của mã OTP xác thực email (5 phút). |
| `OTP_MAX_RETRY_ATTEMPTS` | Integer | `3` | Số lần tối đa được phép nhập sai mã OTP trước khi bị khóa tạm thời. |
| `STREAK_RESET_GRACE_HOURS` | Integer | `28` | Thời gian ân hạn chuỗi ngày học Streak (28 tiếng tính từ 00:00). |
