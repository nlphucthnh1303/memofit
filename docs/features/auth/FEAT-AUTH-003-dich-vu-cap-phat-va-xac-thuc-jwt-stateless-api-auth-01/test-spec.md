---
id: features-auth-feat-auth-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01-test-spec
layer: 3-leaf
keywords: ["FEAT-AUTH-003", "TASK-P1-03", "memofit-api", "system_configurations", "users", "/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/refresh.", "/api/v1/auth/refresh", "dich", "cap", "phat", "xac", "thuc", "jwt", "stateless", "api", "auth"]
related_code: ["memofit-api/src/services/auth.service.js", "memofit-api/src/middleware/auth.middleware.js", "memofit-api/src/controllers/auth.controller.js", "memofit-api/src/routes/auth.routes.js"]
ai_links: []
---

# Test Specification: [FEAT-AUTH-003] - Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `AUTH` | **Sprint**: `Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động`  
> **Cờ đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- **Vai trò bắt buộc (Required Role)**: `PUBLIC / ANONYMOUS (Chưa xác thực) hoặc LEARNER`
- **Yêu cầu JWT Token**: `None (trước khi login) hoặc Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: users & verification_tokens
-- Bản ghi kiểm thử mẫu:
users (id: 101, email: 'learner.test@memofit.vn', status: 'ACTIVE', role: 'LEARNER'); verification_tokens (id: 501, identifier: 'learner.test@memofit.vn', token_hash: '$2b$10$e...', expires_at: NOW() + INTERVAL '300s', is_consumed: false)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Thông tin hợp lệ, OTP đúng & còn hạn | `Email chưa tồn tại` | `PUBLIC` | **Tạo tài khoản mới, cấp JWT tokens** | `201 Created / 200 OK` |
| `R-02` | Mã OTP chính xác nhưng đã quá 300s | `verification_tokens hết hạn` | `PUBLIC` | **Từ chối xác thực, báo OTP hết hạn** | `400 Bad Request (ERR_OTP_EXPIRED)` |
| `R-03` | Mật khẩu sai quá 5 lần liên tiếp | `Tài khoản đang ACTIVE` | `PUBLIC` | **Tạm khóa đăng nhập 15 phút, gửi cảnh báo** | `429 Too Many Requests (ERR_RATE_LIMIT)` |
| `R-04` | Refresh token giả mạo hoặc revoked | `users.refresh_token_revoked=true` | `LEARNER` | **Thu hồi toàn bộ phiên, ép đăng nhập lại** | `401 Unauthorized (ERR_TOKEN_REVOKED)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Email, Mật khẩu, Mã OTP`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Mã OTP (6 chữ số)** | `5 chữ số ('12345')` | `6 chữ số ('839201')` | `6 chữ số chuẩn` | `7 chữ số ('1234567')` | `Chuỗi chữ ('abcdef')` | `Hết hạn lúc T+301s` |
| **Mật khẩu (Password)** | `7 ký tự ('Pass1!')` | `8 ký tự ('Passw0rd!')` | `12-16 ký tự an toàn` | `32 ký tự` | `33 ký tự` | `Ký tự Unicode/Emoji, script tags` |
| **Email** | `Thiếu @ ('testmemofit')` | `Chuẩn ('user@domain.vn')` | `Dài 254 ký tự` | `Dài 255+ ký tự` | `Khoảng trắng '   '` | `null / undefined` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AUTH-003-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `PUBLIC / ANONYMOUS (Chưa xác thực) hoặc LEARNER` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-AUTH-003-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AUTH-003-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-AUTH-003-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-AUTH-003-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AUTH-003-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-AUTH-003-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-AUTH-003-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-AUTH-003-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-AUTH-003-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-AUTH-003
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-AUTH-003

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- **Kịch bản tích hợp**: `Đăng nhập nhận Access Token (15m) + Refresh Token (7d), kiểm tra refresh token rotation`
- **Hợp đồng kế thừa**: `POST /api/v1/auth/login, POST /api/v1/auth/refresh, JWT Stateless Payload, users table`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
