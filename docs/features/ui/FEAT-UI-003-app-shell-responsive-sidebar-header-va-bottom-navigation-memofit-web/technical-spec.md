---
id: features-ui-feat-ui-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web-technical-spec
layer: 2-spoke
keywords: ["FEAT-UI-003", "TASK-UI-03", "memofit-web", "system_configurations", "app", "shell", "responsive", "sidebar", "header", "bottom", "navigation", "memofit", "web"]
related_code: ["memofit-web/src/components/layout/AppShell.tsx", "memofit-web/src/components/layout/Sidebar.tsx", "memofit-web/src/components/layout/Header.tsx", "memofit-web/src/components/layout/BottomNav.tsx"]
ai_links: []
---

# Technical Specification: [FEAT-UI-003] - App Shell Responsive Sidebar Header va Bottom Navigation memofit-web

- **Mã tính năng**: `FEAT-UI-003`
- **Phân hệ**: `memofit-web / memofit-admin` | **Sprint**: `Sprint 0: Nền Tảng Kỹ Thuật & Design System`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `App Shell Responsive Sidebar Header va Bottom Navigation memofit-web` (`FEAT-UI-003`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Atomic Design System, Presentational Component Pattern, Tailwind CSS Tokens.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `App Shell Responsive: Desktop Sidebar, Mobile BottomNav, Sticky Header`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `N/A (Client Design System Primitive)` | `LEARNER / USER` | Thực thi chức năng cốt lõi của tính năng `FEAT-UI-003` |
| `GET` | `N/A (Client Design System Primitive)` | `LEARNER / USER` | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

```typescript
export interface ComponentPropsInterface {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  variant: 'primary' | 'secondary' | 'outline';\n  size: 'sm' | 'md' | 'lg';\n  disabled?: boolean
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

```json
{
    "component": "DesignSystemPrimitive",
    "state": "Rendered",
    "status": "PASS"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `500` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/ui-render-error",
  "title": "Lỗi render giao diện thành phần",
  "status": 500,
  "detail": "Thuộc tính prop truyền vào component không đáp ứng định nghĩa type.",
  "instance": "N/A (Client Design System Primitive)",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên / Admin
    participant UI as Presentation (Shared UI Primitives Library)
    participant Guard as Middleware & Security Guards
    participant Service as DesignSystemProvider
    participant DB as PostgreSQL (N/A (Presentation Primitives))

    Actor->>UI: Thao tác giao diện [App Shell Responsive Sidebar Header va Bottom Navigation memofit-web]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `VITE_API_URL` | `memofit-web` | `URL` | Có | `http://localhost:3000/api/v1` | Base API kết nối Presentation layer |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Base API phía Admin Portal |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `THEME_DEFAULT_MODE` | `String` | `dark` | Giao diện tối mặc định tối ưu hóa cho mắt khi học ban đêm |

---

## Smart Links · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

- Kiểm thử FEAT-UI-003: 10 test case `TC-FEAT-UI-003-01`…`TC-FEAT-UI-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/test-spec|FEAT-UI-003 · test-spec]]).
- Lịch sử FEAT-UI-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/changelog|FEAT-UI-003 · changelog]]).
- Bảng dữ liệu FEAT-UI-003: `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
