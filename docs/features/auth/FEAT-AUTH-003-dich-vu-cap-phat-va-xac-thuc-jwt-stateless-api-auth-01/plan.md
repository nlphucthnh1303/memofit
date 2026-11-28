---
id: features-auth-feat-auth-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01-plan
layer: 2-spoke
keywords: ["FEAT-AUTH-003", "TASK-P1-03", "memofit-api", "system_configurations", "users", "/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/refresh.", "/api/v1/auth/refresh", "dich", "cap", "phat", "xac", "thuc", "jwt", "stateless", "api", "auth"]
related_code: ["memofit-api/src/services/jwt.service.js", "memofit-api/src/middleware/auth.js", "memofit-api/src/controllers/auth.controller.js", "memofit-api/src/routes/auth.route.js"]
ai_links:
  - target: "[[features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-003"
  - target: "[[features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-AUTH-003"
---

# Implementation Plan: [FEAT-AUTH-003] - Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01

- **Mã tính năng**: `FEAT-AUTH-003`
- **Task ID**: `TASK-P1-03`
- **Mục tiêu tính năng**: Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-SYS-03, BR-PAY-01, BR-ADM-10
> - Chênh lệch với đặc tả: Không. Middleware đọc lại `users` ở mỗi request và từ chối tài khoản khác `ACTIVE` (`memofit-api/src/middleware/auth.js:25-30`), nên khóa tài khoản (BR-ADM-10) có hiệu lực ngay.
> - Sai lệch với code: Trạng thái `Planned` trong khi code đã có. Không có `services/auth.service.js`, `middleware/auth.middleware.js`, `routes/auth.routes.js` (thực tế `services/jwt.service.js`, `middleware/auth.js`, `routes/auth.route.js`); không có endpoint logout, refresh token không lưu và không thu hồi được; `JWT_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN` là bắt buộc (`jwt.service.js:21-22`); mục 2 của technical-spec từng chép từ đặc tả OTP. Đã sửa tên file, bảng endpoint, DTO.
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Bảo mật hệ thống cốt lõi: bcrypt băm mật khẩu, ký token JWT stateless, middleware trích xuất và bảo vệ endpoints.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- **Backend Pattern**: Strategy Pattern (JWT Auth Strategy), Middleware Chain, Stateless Authentication
- **Frontend Pattern**: N/A (Backend Core)
- **Lý do lựa chọn & Cách áp dụng**: Stateless JWT giúp hệ thống mở rộng linh hoạt cho cả Web Learner và Admin Portal, dễ dàng kiểm tra quyền trong request pipeline.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
Triển khai chức năng `Dich vu Cap Phat va Xac Thuc JWT Stateless API-AUTH-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (schema Prisma hiện tại 36 bảng).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/jwt.service.js` (không có `auth.service.js`; logic đăng ký/đăng nhập nằm trong `auth.controller.js`) | Tạo mới/Sửa | Logic đăng ký, đăng nhập bcrypt, phát hành accessToken và refreshToken |
| `memofit-api/src/middleware/auth.js` | Tạo mới | Trích xuất Bearer token, verify chữ ký và gắn req.user |
| `memofit-api/src/controllers/auth.controller.js` | Sửa đổi | Endpoints register, login, refresh, me (không có logout) |
| `memofit-api/src/routes/auth.route.js` | Sửa đổi | Khai báo route JWT với Swagger docs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT
- **Tầng Dữ Liệu**: POST /api/v1/auth/login, POST /api/v1/auth/register, POST /api/v1/auth/refresh. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-AUTH-003 Dich vu Cap Phat va Xac Thuc JWT

- Đặc tả kỹ thuật FEAT-AUTH-003: endpoint `POST /api/v1/auth/login`, `POST /api/v1/auth/register`; bảng `system_configurations`, `users`; file chính `memofit-api/src/services/jwt.service.js`, `memofit-api/src/middleware/auth.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-AUTH-003] [[features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/technical-spec|FEAT-AUTH-003 · technical-spec]]).
- Kiểm thử FEAT-AUTH-003: 10 test case `TC-FEAT-AUTH-003-01`…`TC-FEAT-AUTH-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-AUTH-003] [[features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/test-spec|FEAT-AUTH-003 · test-spec]]).
- Lịch sử FEAT-AUTH-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/auth/FEAT-AUTH-003-dich-vu-cap-phat-va-xac-thuc-jwt-stateless-api-auth-01/changelog|FEAT-AUTH-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
