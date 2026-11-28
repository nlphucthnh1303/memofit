---
id: features-uiadm-feat-uiadm-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIADM-025", "TASK-UIADM-25", "memofit-admin", "system_configurations", "/api/v1/admin/analytics/revenue", "/api/v1/admin/analytics/learning..", "/api/v1/dashboard/admin-summary", "dashboard", "bao", "cao", "doanh", "thu", "chi", "van", "hanh", "executive", "analytics", "view"]
related_code: ["memofit-admin/src/app/components/analytics/executive-analytics.ts", "memofit-admin/src/app/components/analytics/executive-analytics.html"]
ai_links: []
---

# Technical Specification: [FEAT-UIADM-025] - Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View

- **Mã tính năng**: `FEAT-UIADM-025`
- **Phân hệ**: `memofit-admin` | **Sprint**: `Sprint 9: CRM Vận Hành & Executive Dashboard`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`LOW`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View` (`FEAT-UIADM-025`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/analytics/executive` (chỉ số đếm tổng; chưa có biểu đồ doanh thu, phễu chuyển đổi).

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/analytics/executive` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Số liệu tổng và 5 học viên mới nhất |

> Nguồn: `memofit-api/src/routes/analytics.route.js:17`, `memofit-api/src/services/analytics.service.js:169-240`. Mọi route được đăng ký cả dưới `/api/v1` và `/api` (`memofit-api/src/app.js:90-91`); Admin Console gọi tiền tố `/api` (`memofit-admin/src/app/environments/environment.ts`). Hai dòng `/api/v1/dashboard/admin-summary` ghi trước đây không tồn tại (rà soát 2026-11-27).

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

Schema Zod thật: không có body, không có tham số lọc. Khối `AdminSummaryQueryDTO` ghi trước đây không thuộc tính năng này (rà soát 2026-11-27).

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

Envelope thật: `{ "success": true, "data", "meta"?, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:11-25`). `data` là `{ overview: { totalUsers, totalActiveLearners, totalVocabularies, totalExams, totalSubscriptions, activeSubscriptions, totalOrders, totalRevenueVnd }, recentUsers }` (`memofit-api/src/services/analytics.service.js:169-240`). Mẫu `totalLearners/proSubscribers/...` ghi trước đây thuộc endpoint không tồn tại (rà soát 2026-11-27).

### 2.4. Định Dạng Lỗi Thực Tế (chưa theo RFC 7807) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

Đính chính 2026-11-27: code hiện tại **không** dùng RFC 7807. Lỗi trả về `application/json` dạng `{ "success": false, "error": { "code", "message", "details"? }, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:27-40`, `memofit-api/src/middleware/errorHandler.js:4-57`). Ví dụ thiếu quyền: HTTP `403`, `error.code = "FORBIDDEN"` từ `requireRole` (`memofit-api/src/middleware/rbac.middleware.js:20-33`).

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị Viên
    participant UI as Presentation (Angular Admin View Component (memofit-admin/src/app/))
    participant Guard as Middleware & Security Guards
    participant Service as AdminHttpClientService & SignalsStore
    participant DB as PostgreSQL (Backend PostgreSQL (Prisma ORM))

    Actor->>UI: Thao tác giao diện [Dashboard Bao Cao Doanh Thu va Chi So Van Hanh Executive Analytics View]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular |
| `production` | `memofit-admin` | `Boolean` | Có | `false` | Cờ chế độ build production của Angular |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| _(không có)_ | — | — | Màn này không đọc tham số nào trong `system_configurations`; khóa `ADMIN_PAGE_SIZE_DEFAULT` ghi trước đây không có trong seed lẫn code (rà soát 2026-11-27) |

---

## Smart Links · FEAT-UIADM-025 Dashboard Bao Cao Doanh Thu va Chi So

- Kiểm thử FEAT-UIADM-025: 10 test case `TC-FEAT-UIADM-025-01`…`TC-FEAT-UIADM-025-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/test-spec|FEAT-UIADM-025 · test-spec]]).
- Lịch sử FEAT-UIADM-025: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-025-dashboard-bao-cao-doanh-thu-va-chi-so-van-hanh-executive-analytics-view/changelog|FEAT-UIADM-025 · changelog]]).
- Bảng dữ liệu FEAT-UIADM-025: `users`, `user_subscriptions`, `subscription_orders`, `vocabularies`, `exams` thuộc schema Prisma hiện tại (36 model, `memofit-api/prisma/schema.prisma`) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi thực tế dạng `{success:false, error:{code,message,details?}, timestamp}`, chưa theo RFC 7807 ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
