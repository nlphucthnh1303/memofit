---
id: features-rbac-feat-rbac-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01-technical-spec
layer: 2-spoke
keywords: ["FEAT-RBAC-001", "TASK-P1-04", "memofit-api", "admin_permissions", "admin_roles", "system_configurations", "users", "/api/v1/admin/roles", "/api/v1/admin/roles/:id/permissions.", "/api/v1/rbac/roles/:roleId/permissions", "dynamic", "rbac", "guard", "middleware", "tran", "phan", "quyen", "api"]
related_code: ["memofit-api/src/middleware/rbac.middleware.js", "memofit-api/src/services/rbac.service.js", "memofit-api/src/controllers/rbac.controller.js", "memofit-api/src/routes/rbac.routes.js"]
ai_links: []
---

# Technical Specification: [FEAT-RBAC-001] - Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01

- **Mã tính năng**: `FEAT-RBAC-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01` (`FEAT-RBAC-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Dynamic RBAC Matrix Guard, Role-Inheritance Tree, Middleware Policy Engine.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `Dynamic RBAC Middleware Guard, admin_roles, admin_permissions, users.role_id tables`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/rbac/roles` (cùng router với `/api/v1/admin/roles`) | `ADMIN`, `SUPER_ADMIN` | Danh sách vai trò kèm quyền |
| `GET` | `/api/v1/rbac/roles/:id` | `ADMIN`, `SUPER_ADMIN` | Chi tiết vai trò |
| `POST` | `/api/v1/rbac/roles` | `SUPER_ADMIN` | Tạo vai trò |
| `PUT` | `/api/v1/rbac/roles/:id/permissions` | `SUPER_ADMIN` | Thay toàn bộ quyền của vai trò |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

```typescript
export interface UpdateRolePermissionsDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  id: number (tham số đường dẫn);\n  permissions: Array<{ module: string; action: string }> (required)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

```json
{
    "success": true,
    "data": {
      "roleId": "rol_content_editor",
      "roleName": "CONTENT_EDITOR",
      "assignedPermissionsCount": 18,
      "updatedAt": "2026-11-10T15:00:00.000Z"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `403` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/permission-denied",
  "title": "Từ chối quyền truy cập do thiếu quyền hạn RBAC",
  "status": 403,
  "detail": "Tài khoản của bạn không sở hữu quyền 'MANAGE_RBAC_MATRIX' để thực hiện thao tác này.",
  "instance": "PUT /api/v1/rbac/roles/:roleId/permissions",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Super Admin / Staff
    participant UI as Presentation (Roles Permission Matrix View (memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as RBACService & PolicyGuard
    participant DB as PostgreSQL (admin_roles, admin_permissions, users)

    Actor->>UI: Thao tác giao diện [Dynamic RBAC Guard Middleware va Ma Tran Phan Quyen API-RBAC-01]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu trữ ma trận phân quyền động 40+ quyền hạn |
| `JWT_SECRET` | `memofit-api` | `String` | Có (Secret) | `memofit_ultra_secret_key_32chars` | Ký và giải mã JWT; payload chỉ có `userId`, `email`, `role`, không nhúng permissions |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `RBAC_CACHE_TTL_SECONDS` | `Integer` | `300` | Thời gian lưu bộ nhớ đệm ma trận quyền hạn trước khi đọc lại DB (chưa có trong seed; code không có cache) |

---

## Smart Links · FEAT-RBAC-001 Dynamic RBAC Guard Middleware va Ma Tran Phan

- Kiểm thử FEAT-RBAC-001: 10 test case `TC-FEAT-RBAC-001-01`…`TC-FEAT-RBAC-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/test-spec|FEAT-RBAC-001 · test-spec]]).
- Lịch sử FEAT-RBAC-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/rbac/FEAT-RBAC-001-dynamic-rbac-guard-middleware-va-ma-tran-phan-quyen-api-rbac-01/changelog|FEAT-RBAC-001 · changelog]]).
- Bảng dữ liệu FEAT-RBAC-001: `admin_permissions`, `admin_roles`, `system_configurations`, `users` thuộc schema Prisma hiện tại (36 bảng; tài liệu dưới đây còn ghi 28) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
