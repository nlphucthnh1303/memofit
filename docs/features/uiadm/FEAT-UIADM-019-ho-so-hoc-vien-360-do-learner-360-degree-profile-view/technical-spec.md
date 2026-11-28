---
id: features-uiadm-feat-uiadm-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIADM-019", "TASK-UIADM-19", "memofit-admin", "system_configurations", "/api/v1/admin/users/:id/360", "/api/v1/admin/users/:id/status..", "/api/v1/crm/learners/:id/360", "/api/v1/dashboard/admin-summary", "hoc", "vien", "360", "learner", "degree", "profile", "view"]
related_code: ["memofit-admin/src/app/components/crm/user-detail/user-detail.ts", "memofit-admin/src/app/components/crm/user-detail/user-detail.html"]
ai_links: []
---

# Technical Specification: [FEAT-UIADM-019] - Ho So Hoc Vien 360 Do Learner 360 Degree Profile View

- **Mã tính năng**: `FEAT-UIADM-019`
- **Phân hệ**: `memofit-admin` | **Sprint**: `Sprint 9: CRM Vận Hành & Executive Dashboard`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`LOW`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Ho So Hoc Vien 360 Do Learner 360 Degree Profile View` (`FEAT-UIADM-019`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/users/:id`, `PUT /api/v1/users/:id` (khóa/mở khóa bằng trường `status`).

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/users/:id` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Hồ sơ chi tiết |
| `PUT` | `/api/users/:id` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN); chỉ SUPER_ADMIN sửa được tài khoản SUPER_ADMIN | Sửa tài khoản, khóa/mở khóa qua `status` (UI chưa dùng) |

> Nguồn: `memofit-api/src/routes/users.route.js:41-44`, `memofit-api/src/controllers/users.controller.js:58-168`. Mọi route được đăng ký cả dưới `/api/v1` và `/api` (`memofit-api/src/app.js:90-91`); Admin Console gọi tiền tố `/api` (`memofit-admin/src/app/environments/environment.ts`). Hai dòng `/api/v1/dashboard/admin-summary` ghi trước đây không tồn tại (rà soát 2026-11-27).

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

Schema Zod thật: `updateUserSchema` (`memofit-api/src/validators/admin.validators.js:138-150`, `status` thuộc ACTIVE/BANNED/PENDING_VERIFICATION). Khối `AdminSummaryQueryDTO` ghi trước đây không thuộc tính năng này (rà soát 2026-11-27).

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

Envelope thật: `{ "success": true, "data", "meta"?, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:11-25`). `data` gồm thông tin tài khoản, `user_study_goals`, toàn bộ `user_subscriptions` kèm `plan`, 10 `user_streak_history`, 5 `quiz_sessions` (`memofit-api/src/controllers/users.controller.js:58-89`). Mẫu `totalLearners/proSubscribers/...` ghi trước đây thuộc endpoint không tồn tại (rà soát 2026-11-27).

### 2.4. Định Dạng Lỗi Thực Tế (chưa theo RFC 7807) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

Đính chính 2026-11-27: code hiện tại **không** dùng RFC 7807. Lỗi trả về `application/json` dạng `{ "success": false, "error": { "code", "message", "details"? }, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:27-40`, `memofit-api/src/middleware/errorHandler.js:4-57`). Ví dụ thiếu quyền: HTTP `403`, `error.code = "FORBIDDEN"` từ `requireRole` (`memofit-api/src/middleware/rbac.middleware.js:20-33`).

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị Viên
    participant UI as Presentation (Angular Admin View Component (memofit-admin/src/app/))
    participant Guard as Middleware & Security Guards
    participant Service as AdminHttpClientService & SignalsStore
    participant DB as PostgreSQL (Backend PostgreSQL (Prisma ORM))

    Actor->>UI: Thao tác giao diện [Ho So Hoc Vien 360 Do Learner 360 Degree Profile View]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular |
| `production` | `memofit-admin` | `Boolean` | Có | `false` | Cờ chế độ build production của Angular |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| _(không có)_ | — | — | Màn này không đọc tham số nào trong `system_configurations`; khóa `ADMIN_PAGE_SIZE_DEFAULT` ghi trước đây không có trong seed lẫn code (rà soát 2026-11-27) |

---

## Smart Links · FEAT-UIADM-019 Ho So Hoc Vien 360 Do Learner 360

- Kiểm thử FEAT-UIADM-019: 10 test case `TC-FEAT-UIADM-019-01`…`TC-FEAT-UIADM-019-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/test-spec|FEAT-UIADM-019 · test-spec]]).
- Lịch sử FEAT-UIADM-019: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-019-ho-so-hoc-vien-360-do-learner-360-degree-profile-view/changelog|FEAT-UIADM-019 · changelog]]).
- Bảng dữ liệu FEAT-UIADM-019: `users`, `user_study_goals`, `user_subscriptions`, `subscription_plans`, `user_streak_history`, `quiz_sessions` thuộc schema Prisma hiện tại (36 model, `memofit-api/prisma/schema.prisma`) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi thực tế dạng `{success:false, error:{code,message,details?}, timestamp}`, chưa theo RFC 7807 ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
