---
id: features-uiadm-feat-uiadm-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIADM-024", "TASK-UIADM-24", "memofit-admin", "system_configurations", "/api/v1/admin/configs", "/api/v1/admin/configs..", "/api/v1/system-configurations", "/api/v1/dashboard/admin-summary", "trang", "cau", "hinh", "tham", "toan", "cuc", "system", "global", "configurations", "view"]
related_code: ["memofit-admin/src/app/components/global-configs/global-configs.ts", "memofit-admin/src/app/components/global-configs/global-configs.html"]
ai_links: []
---

# Technical Specification: [FEAT-UIADM-024] - Trang Cau Hinh Tham So Toan Cuc System Global Configurations View

- **Mã tính năng**: `FEAT-UIADM-024`
- **Phân hệ**: `memofit-admin` | **Sprint**: `Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Trang Cau Hinh Tham So Toan Cuc System Global Configurations View` (`FEAT-UIADM-024`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/system-configurations`, `PUT /api/v1/system-configurations/:configKey`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/system-configurations` | Đã đăng nhập; không phải ADMIN/SUPER_ADMIN chỉ thấy khóa `is_public` | Danh sách tham số |
| `GET` | `/api/system-configurations/:configKey` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Chi tiết tham số |
| `PUT` | `/api/system-configurations/:configKey` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Tạo hoặc sửa (upsert) |
| `DELETE` | `/api/system-configurations/:configKey` | `SUPER_ADMIN` | Xóa (UI chưa dùng) |

> Nguồn: `memofit-api/src/routes/config.route.js:19-22`, `memofit-api/src/controllers/config.controller.js:4-12`. Mọi route được đăng ký cả dưới `/api/v1` và `/api` (`memofit-api/src/app.js:90-91`); Admin Console gọi tiền tố `/api` (`memofit-admin/src/app/environments/environment.ts`). Hai dòng `/api/v1/dashboard/admin-summary` ghi trước đây không tồn tại (rà soát 2026-11-27).

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

Schema Zod thật: `updateConfigSchema` (`memofit-api/src/validators/admin.validators.js:102-107`; `data_type` chỉ nhận STRING / NUMBER / BOOLEAN / JSON). Khối `AdminSummaryQueryDTO` ghi trước đây không thuộc tính năng này (rà soát 2026-11-27).

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

Envelope thật: `{ "success": true, "data", "meta"?, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:11-25`). `data` là mảng `system_configurations` (`memofit-api/src/services/config.service.js:4-10`). Mẫu `totalLearners/proSubscribers/...` ghi trước đây thuộc endpoint không tồn tại (rà soát 2026-11-27).

### 2.4. Định Dạng Lỗi Thực Tế (chưa theo RFC 7807) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

Đính chính 2026-11-27: code hiện tại **không** dùng RFC 7807. Lỗi trả về `application/json` dạng `{ "success": false, "error": { "code", "message", "details"? }, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:27-40`, `memofit-api/src/middleware/errorHandler.js:4-57`). Ví dụ thiếu quyền: HTTP `403`, `error.code = "FORBIDDEN"` từ `requireRole` (`memofit-api/src/middleware/rbac.middleware.js:20-33`).

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị Viên
    participant UI as Presentation (Angular Admin View Component (memofit-admin/src/app/))
    participant Guard as Middleware & Security Guards
    participant Service as AdminHttpClientService & SignalsStore
    participant DB as PostgreSQL (Backend PostgreSQL (Prisma ORM))

    Actor->>UI: Thao tác giao diện [Trang Cau Hinh Tham So Toan Cuc System Global Configurations View]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular |
| `production` | `memofit-admin` | `Boolean` | Có | `false` | Cờ chế độ build production của Angular |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `FREE_DAILY_AI_CREDITS` | số (lưu chuỗi) | chưa seed, mặc định `5` | Lượt AI miễn phí mỗi ngày, một quỹ chung cho mọi tính năng AI (`memofit-api/src/services/subscriptionGuard.service.js:4-19`) |
| `SM2_MASTERED_INTERVAL_DAYS` | `INTEGER` | `21` | Đọc ở `memofit-api/src/services/sm2.service.js:10` |
| `SRS_MAX_INTERVAL_DAYS` | `INTEGER` | `365` | Đọc ở `memofit-api/src/services/sm2.service.js:11` |
| `AI_PROMPT_TEMPLATES` | JSON | không seed | Đọc/ghi ở `memofit-api/src/controllers/ai.controller.js:87-114` |
| `GEMINI_MODEL_DEFAULT`, `DAILY_STUDY_TARGET_MINUTES`, `PRISMA_POOL_SIZE` | — | seed ở `memofit-api/prisma/seed_master.js:27-29` | Không thấy code đọc (model Gemini lấy từ env `GEMINI_MODEL_NAME`, `ai.service.js:5`). Khóa `ADMIN_PAGE_SIZE_DEFAULT` ghi trước đây không tồn tại |

---

## Smart Links · FEAT-UIADM-024 Trang Cau Hinh Tham So Toan Cuc System

- Kiểm thử FEAT-UIADM-024: 10 test case `TC-FEAT-UIADM-024-01`…`TC-FEAT-UIADM-024-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/test-spec|FEAT-UIADM-024 · test-spec]]).
- Lịch sử FEAT-UIADM-024: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-024-trang-cau-hinh-tham-so-toan-cuc-system-global-configurations-view/changelog|FEAT-UIADM-024 · changelog]]).
- Bảng dữ liệu FEAT-UIADM-024: `system_configurations` thuộc schema Prisma hiện tại (36 model, `memofit-api/prisma/schema.prisma`) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi thực tế dạng `{success:false, error:{code,message,details?}, timestamp}`, chưa theo RFC 7807 ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
