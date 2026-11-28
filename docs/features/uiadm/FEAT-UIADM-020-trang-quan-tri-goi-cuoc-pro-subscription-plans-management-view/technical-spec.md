---
id: features-uiadm-feat-uiadm-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIADM-020", "TASK-UIADM-20", "memofit-admin", "system_configurations", "/api/v1/admin/subscriptions/plans", "/api/v1/admin/subscriptions/plans/:id..", "/api/v1/billing/plans", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "goi", "cuoc", "pro", "subscription", "plans", "management", "view"]
related_code: ["memofit-admin/src/app/components/billing/plans/plans.ts", "memofit-admin/src/app/components/billing/plans/plans.html"]
ai_links: []
---

# Technical Specification: [FEAT-UIADM-020] - Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View

- **Mã tính năng**: `FEAT-UIADM-020`
- **Phân hệ**: `memofit-admin` | **Sprint**: `Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View` (`FEAT-UIADM-020`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/subscriptions/plans/all`, `POST /api/v1/subscriptions/plans`, `PUT /api/v1/subscriptions/plans/:id`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/subscriptions/plans` | Công khai | Gói đang bán |
| `GET` | `/api/subscriptions/plans/all` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Mọi gói |
| `POST` | `/api/subscriptions/plans` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Tạo gói |
| `PUT` | `/api/subscriptions/plans/:id` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Sửa gói, bật/tắt bán |
| `DELETE` | `/api/subscriptions/plans/:id` | `STAFF_ADMIN` (ADMIN, SUPER_ADMIN) | Xóa gói (UI chưa dùng) |

> Nguồn: `memofit-api/src/routes/subscription.route.js:27-33`. Mọi route được đăng ký cả dưới `/api/v1` và `/api` (`memofit-api/src/app.js:90-91`); Admin Console gọi tiền tố `/api` (`memofit-admin/src/app/environments/environment.ts`). Hai dòng `/api/v1/dashboard/admin-summary` ghi trước đây không tồn tại (rà soát 2026-11-27).

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

Schema Zod thật: `createPlanSchema`, `updatePlanSchema` (`memofit-api/src/validators/admin.validators.js:69-96`); không có trường hạn mức AI hay loại thời hạn. Khối `AdminSummaryQueryDTO` ghi trước đây không thuộc tính năng này (rà soát 2026-11-27).

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

Envelope thật: `{ "success": true, "data", "meta"?, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:11-25`). `data` là mảng `subscription_plans` (`plan_code`, `name`, `description`, `duration_days`, `price`, `discount_price`, `features`, `is_active`). Mẫu `totalLearners/proSubscribers/...` ghi trước đây thuộc endpoint không tồn tại (rà soát 2026-11-27).

### 2.4. Định Dạng Lỗi Thực Tế (chưa theo RFC 7807) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

Đính chính 2026-11-27: code hiện tại **không** dùng RFC 7807. Lỗi trả về `application/json` dạng `{ "success": false, "error": { "code", "message", "details"? }, "timestamp" }` (`memofit-api/src/utils/apiResponse.js:27-40`, `memofit-api/src/middleware/errorHandler.js:4-57`). Ví dụ thiếu quyền: HTTP `403`, `error.code = "FORBIDDEN"` từ `requireRole` (`memofit-api/src/middleware/rbac.middleware.js:20-33`).

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị Viên
    participant UI as Presentation (Angular Admin View Component (memofit-admin/src/app/))
    participant Guard as Middleware & Security Guards
    participant Service as AdminHttpClientService & SignalsStore
    participant DB as PostgreSQL (Backend PostgreSQL (Prisma ORM))

    Actor->>UI: Thao tác giao diện [Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular |
| `production` | `memofit-admin` | `Boolean` | Có | `false` | Cờ chế độ build production của Angular |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `FREE_DAILY_AI_CREDITS` | số (lưu chuỗi) | chưa seed, mặc định `5` | Lượt AI miễn phí mỗi ngày, dùng chung mọi tính năng AI (`memofit-api/src/services/subscriptionGuard.service.js:4-19`); gói cước chưa có hạn mức AI riêng (BR-ADM-11, OQ-06). Khóa `ADMIN_PAGE_SIZE_DEFAULT` ghi trước đây không tồn tại trong seed lẫn code |

---

## Smart Links · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

- Kiểm thử FEAT-UIADM-020: 10 test case `TC-FEAT-UIADM-020-01`…`TC-FEAT-UIADM-020-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/test-spec|FEAT-UIADM-020 · test-spec]]).
- Lịch sử FEAT-UIADM-020: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/changelog|FEAT-UIADM-020 · changelog]]).
- Bảng dữ liệu FEAT-UIADM-020: `subscription_plans` thuộc schema Prisma hiện tại (36 model, `memofit-api/prisma/schema.prisma`) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi thực tế dạng `{success:false, error:{code,message,details?}, timestamp}`, chưa theo RFC 7807 ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
