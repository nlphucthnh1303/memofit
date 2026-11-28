---
id: features-config-feat-config-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations-technical-spec
layer: 2-spoke
keywords: ["FEAT-CONFIG-001", "TASK-P1-08", "memofit-api", "system_configurations", "/api/v1/admin/configs", "/api/v1/admin/configs/:key.", "/api/v1/system-configurations", "api", "quan", "cau", "hinh", "thong", "dong", "system", "configurations"]
related_code: ["memofit-api/src/services/config.service.js", "memofit-api/src/controllers/config.controller.js", "memofit-api/src/routes/config.routes.js"]
ai_links: []
---

# Technical Specification: [FEAT-CONFIG-001] - API Quan ly Cau hinh He thong Dong system_configurations

- **Mã tính năng**: `FEAT-CONFIG-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 1: Xác Thực, Phân Quyền RBAC & Cấu Hình Động`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`MEDIUM`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `API Quan ly Cau hinh He thong Dong system_configurations` (`FEAT-CONFIG-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Key-Value Dynamic Configuration Store, Hot-Reload Cache Provider.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET/PUT/DELETE /api/v1/system-configurations, system_configurations table`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/system-configurations` | Mọi tài khoản đăng nhập (chỉ thấy `is_public` nếu không phải `ADMIN`/`SUPER_ADMIN`) | Danh sách cấu hình |
| `GET` | `/api/v1/system-configurations/:configKey` | `ADMIN`, `SUPER_ADMIN` | Đọc một cấu hình |
| `PUT` | `/api/v1/system-configurations/:configKey` | `ADMIN`, `SUPER_ADMIN` | Tạo mới hoặc cập nhật (upsert) |
| `DELETE` | `/api/v1/system-configurations/:configKey` | `SUPER_ADMIN` | Xóa cấu hình |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

```typescript
export interface UpdateConfigValueDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  configKey: string (tham số đường dẫn);\n  config_value: string (required);\n  data_type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'JSON';\n  description: string | null;\n  is_public: boolean
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

```json
{
    "success": true,
    "data": {
      "config_key": "SM2_MASTERED_INTERVAL_DAYS",
      "config_value": "21",
      "data_type": "NUMBER",
      "updatedAt": "2026-11-10T15:00:00.000Z"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `400` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/config-immutable",
  "title": "Tham số cấu hình hệ thống ở trạng thái Read-Only",
  "status": 400,
  "detail": "Tham số cấu hình được đánh dấu là bất biến trong runtime và không được phép ghi đè.",
  "instance": "PUT /api/v1/system-configurations/:configKey",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Super Admin
    participant UI as Presentation (System Global Configurations View (memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as ConfigurationService
    participant DB as PostgreSQL (system_configurations)

    Actor->>UI: Thao tác giao diện [API Quan ly Cau hinh He thong Dong system_configurations]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Bảng system_configurations chứa toàn bộ tham số động |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `CONFIG_SYNC_INTERVAL_SECONDS` | `Integer` | `60` | Chu kỳ đồng bộ tham số mới giữa các worker threads (chưa có trong seed; code không có cache hay đồng bộ) |

---

## Smart Links · FEAT-CONFIG-001 API Quan ly Cau hinh He thong Dong

- Kiểm thử FEAT-CONFIG-001: 10 test case `TC-FEAT-CONFIG-001-01`…`TC-FEAT-CONFIG-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/test-spec|FEAT-CONFIG-001 · test-spec]]).
- Lịch sử FEAT-CONFIG-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/config/FEAT-CONFIG-001-api-quan-ly-cau-hinh-he-thong-dong-system-configurations/changelog|FEAT-CONFIG-001 · changelog]]).
- Bảng dữ liệu FEAT-CONFIG-001: `system_configurations` thuộc schema Prisma hiện tại (36 bảng; tài liệu dưới đây còn ghi 28) ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
