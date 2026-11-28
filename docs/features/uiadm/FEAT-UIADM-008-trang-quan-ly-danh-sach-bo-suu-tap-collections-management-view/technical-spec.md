---
id: features-uiadm-feat-uiadm-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view-technical-spec
layer: 2-spoke
keywords: ["FEAT-UIADM-008", "TASK-UIADM-08", "memofit-admin", "collections", "system_configurations", "/api/v1/admin/collections", "/api/v1/admin/collections..", "/api/v1/topics", "/api/v1/dashboard/admin-summary", "trang", "quan", "danh", "sach", "suu", "tap", "management", "view"]
related_code: ["memofit-admin/src/app/components/collection/collection.ts", "memofit-admin/src/app/components/collection/collection.html", "memofit-admin/src/app/services/collections.service.ts"]
ai_links: []
---

# Technical Specification: [FEAT-UIADM-008] - Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View

- **Mã tính năng**: `FEAT-UIADM-008`
- **Phân hệ**: `memofit-admin` | **Sprint**: `Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`MEDIUM`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View` (`FEAT-UIADM-008`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `createCollectionSchema`/`updateCollectionSchema` (memofit-api/src/validators/content.validators.js), `/api/collections`, bảng `collections`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/collections?search=&sort=` | Đã đăng nhập | Danh sách bộ sưu tập |
| `POST` | `/api/collections` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Thêm bộ sưu tập |
| `PUT` | `/api/collections/:id` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Sửa bộ sưu tập |
| `DELETE` | `/api/collections/:id` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Xóa mềm bộ sưu tập |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

```typescript
export interface AdminSummaryQueryDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  None (tự động đính kèm Bearer Token qua AuthInterceptor)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

```json
{
    "success": true,
    "data": {
      "totalLearners": 1520,
      "proSubscribers": 218,
      "monthlyRevenue": 130582000,
      "activeVocabularyCount": 10450
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `403` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/admin-forbidden",
  "title": "Từ chối truy cập quyền quản trị",
  "status": 403,
  "detail": "Yêu cầu quyền hạn Admin hoặc Super Admin để xem báo cáo.",
  "instance": "GET /api/v1/dashboard/admin-summary",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị Viên
    participant UI as Presentation (Angular Admin View Component (memofit-admin/src/app/))
    participant Guard as Middleware & Security Guards
    participant Service as AdminHttpClientService & SignalsStore
    participant DB as PostgreSQL (Backend PostgreSQL (Prisma ORM))

    Actor->>UI: Thao tác giao diện [Trang Quan Ly Danh Sach Bo Suu Tap Collections Management View]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `apiUrl` | `memofit-admin` | `URL` | Có | `http://localhost:3000/api` | Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular |
| `production` | `memofit-admin` | `Boolean` | Có | `false` | Cờ chế độ build production của Angular |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `ADMIN_PAGE_SIZE_DEFAULT` | `Integer` | `20` | Số dòng mặc định trên bảng dữ liệu quản trị Angular Material |

---

## Smart Links · FEAT-UIADM-008 Trang Quan Ly Danh Sach Bo Suu Tap

- Kiểm thử FEAT-UIADM-008: 10 test case `TC-FEAT-UIADM-008-01`…`TC-FEAT-UIADM-008-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/test-spec|FEAT-UIADM-008 · test-spec]]).
- Lịch sử FEAT-UIADM-008: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-008-trang-quan-ly-danh-sach-bo-suu-tap-collections-management-view/changelog|FEAT-UIADM-008 · changelog]]).
- Bảng dữ liệu FEAT-UIADM-008: `collections`, `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
