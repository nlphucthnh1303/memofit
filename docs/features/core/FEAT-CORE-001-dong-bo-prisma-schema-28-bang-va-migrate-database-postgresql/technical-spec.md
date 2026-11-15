---
id: features-core-feat-core-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql-technical-spec
layer: 2-spoke
keywords: ["FEAT-CORE-001", "TASK-P1-01", "memofit-api", "questions", "system_configurations", "users", "dong", "prisma", "schema", "bang", "migrate", "database", "postgresql"]
related_code: ["memofit-api/prisma/schema.prisma", "memofit-api/prisma/migrations/", "memofit-api/prisma/seed.ts"]
ai_links: []
---

# Technical Specification: [FEAT-CORE-001] - Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL

- **Mã tính năng**: `FEAT-CORE-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 0: Nền Tảng Kỹ Thuật & Design System`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL` (`FEAT-CORE-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Data Mapper Pattern, Database Repository Pattern, ACID Transaction Guarantee, Schema 3NF.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `Prisma Schema 28 bảng chuẩn 3NF, PostgreSQL Migrations, Prisma Client DTOs`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `Prisma Database Migration & Connection Pool` | `LEARNER / USER` | Thực thi chức năng cốt lõi của tính năng `FEAT-CORE-001` |
| `GET` | `Prisma Database Migration & Connection Pool` | `LEARNER / USER` | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

```typescript
export interface PrismaMigrationDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  schema.prisma mapping definitions
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

```json
{
    "success": true,
    "data": {
      "appliedMigrations": 28,
      "schemaState": "SYNCHRONIZED",
      "connectionPool": "READY"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `500` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/database-connection-failed",
  "title": "Mất kết nối tới cơ sở dữ liệu PostgreSQL",
  "status": 500,
  "detail": "Không thể thiết lập kết nối tới CSDL. Prisma connection pool timeout sau 5000ms.",
  "instance": "Prisma Database Migration & Connection Pool",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Backend Service Layer
    participant UI as Presentation (Prisma Client ORM)
    participant Guard as Middleware & Security Guards
    participant Service as PrismaDatabaseClient
    participant DB as PostgreSQL (28 PostgreSQL Tables)

    Actor->>UI: Thao tác giao diện [Dong bo Prisma Schema 28 bang va Migrate Database PostgreSQL]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Chuỗi kết nối CSDL PostgreSQL 28 bảng chuẩn hóa 3NF |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `PRISMA_POOL_SIZE` | `Integer` | `20` | Số lượng kết nối tối đa trong Connection Pool của Prisma |

---

## Smart Links · FEAT-CORE-001 Dong bo Prisma Schema 28 bang va Migrate

- Kiểm thử FEAT-CORE-001: 10 test case `TC-FEAT-CORE-001-01`…`TC-FEAT-CORE-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/test-spec|FEAT-CORE-001 · test-spec]]).
- Lịch sử FEAT-CORE-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/core/FEAT-CORE-001-dong-bo-prisma-schema-28-bang-va-migrate-database-postgresql/changelog|FEAT-CORE-001 · changelog]]).
- Bảng dữ liệu FEAT-CORE-001: `questions`, `system_configurations`, `users` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
