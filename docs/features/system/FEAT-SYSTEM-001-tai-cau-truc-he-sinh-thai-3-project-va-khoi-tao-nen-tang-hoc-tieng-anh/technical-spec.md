---
id: features-system-feat-system-001-tai-cau-truc-he-sinh-thai-3-project-va-khoi-tao-nen-tang-hoc-tieng-anh-technical-spec
layer: 2-spoke
keywords: ["FEAT-SYSTEM-001", "Workspace Root", "interactive_videos", "learning_paths", "path_stages", "questions", "subscription_orders", "system_configurations", "/api/v1/health", "sinh", "projects", "anh", "duolingo", "style"]
related_code: ["memofit-api/prisma/schema.prisma", "memofit-api/src/middleware/role.middleware.js", "memofit-api/src/routes/index.js", "memofit-api/src/services/payos.service.js", "memofit-admin/src/app/app.routes.ts", "memofit-web/package.json", "memofit-web/src/App.tsx", "memofit-web/src/features/roadmap/"]
ai_links: []
---

# Technical Specification: [FEAT-SYSTEM-001] - Tai cau truc he sinh thai 3 project va khoi tao nen tang hoc tieng Anh

- **Mã tính năng**: `FEAT-SYSTEM-001`
- **Phân hệ**: `Workspace Root` | **Sprint**: `Sprint 0: Nền Tảng Kỹ Thuật & Design System`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Tai cau truc he sinh thai 3 project va khoi tao nen tang hoc tieng Anh` (`FEAT-SYSTEM-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Monorepo Architecture, Unified Package Management, Workspaces Orchestration.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `Monorepo Root Setup, Workspace Dependencies, Base Scripts`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `GET /api/v1/health` | `LEARNER / USER` | Thực thi chức năng cốt lõi của tính năng `FEAT-SYSTEM-001` |
| `GET` | `GET /api/v1/health` | `LEARNER / USER` | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

```typescript
export interface None {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  None
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

```json
{
    "success": true,
    "data": {
      "status": "UP",
      "database": "CONNECTED",
      "redis": "CONNECTED",
      "version": "1.0.0"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `503` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/system-maintenance",
  "title": "Hệ thống đang bảo trì",
  "status": 503,
  "detail": "Hệ thống đang tiến hành nâng cấp định kỳ.",
  "instance": "GET /api/v1/health",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Kỹ Sư Hệ Thống / DevOps
    participant UI as Presentation (Root Workspace Scripts)
    participant Guard as Middleware & Security Guards
    participant Service as SystemBootstrapService
    participant DB as PostgreSQL (All 28 PostgreSQL Tables)

    Actor->>UI: Thao tác giao diện [Tai cau truc he sinh thai 3 project va khoi tao nen tang hoc tieng Anh]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `NODE_ENV` | `All Repos` | `String` | Có | `development` | Môi trường runtime toàn hệ thống |
| `PORT` | `memofit-api` | `Number` | Không | `3000` | Cổng kết nối máy chủ API |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `SYSTEM_MAINTENANCE_MODE` | `Boolean` | `false` | Cờ kích hoạt chế độ bảo trì toàn hệ thống |

---

## Smart Links · FEAT-SYSTEM-001 Tái Cấu Trúc Hệ Sinh Thái 3 Projects

- Kiểm thử FEAT-SYSTEM-001: 10 test case `TC-FEAT-SYSTEM-001-01`…`TC-FEAT-SYSTEM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/system/FEAT-SYSTEM-001-tai-cau-truc-he-sinh-thai-3-project-va-khoi-tao-nen-tang-hoc-tieng-anh/test-spec|FEAT-SYSTEM-001 · test-spec]]).
- Lịch sử FEAT-SYSTEM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-02 ([AUTO-SKIP] [[features/system/FEAT-SYSTEM-001-tai-cau-truc-he-sinh-thai-3-project-va-khoi-tao-nen-tang-hoc-tieng-anh/changelog|FEAT-SYSTEM-001 · changelog]]).
- Bảng dữ liệu FEAT-SYSTEM-001: `interactive_videos`, `learning_paths`, `path_stages`, `questions`, `subscription_orders`, `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
