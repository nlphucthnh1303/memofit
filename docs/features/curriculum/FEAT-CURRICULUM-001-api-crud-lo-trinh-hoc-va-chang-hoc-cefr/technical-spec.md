---
id: features-curriculum-feat-curriculum-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr-technical-spec
layer: 2-spoke
keywords: ["FEAT-CURRICULUM-001", "TASK-P2-01", "memofit-api", "learning_paths", "path_stages", "path_topics", "reading_passages", "system_configurations", "/api/v1/admin/paths", "/api/v1/admin/stages.", "/api/v1/curriculum/paths", "api", "crud", "trinh", "hoc", "chang", "cefr"]
related_code: ["memofit-api/src/services/curriculum.service.js", "memofit-api/src/controllers/curriculum.controller.js", "memofit-api/src/routes/curriculum.route.js"]
ai_links: []
---

# Technical Specification: [FEAT-CURRICULUM-001] - API CRUD Lo trinh Hoc va Chang hoc CEFR

- **Mã tính năng**: `FEAT-CURRICULUM-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `API CRUD Lo trinh Hoc va Chang hoc CEFR` (`FEAT-CURRICULUM-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Hierarchical Composite Pattern (Course -> Level -> Topic -> Unit), Stage Progression State Machine.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET/POST/PUT/DELETE /api/v1/curriculum/paths, /api/v1/curriculum/stages, learning_paths, path_stages tables`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/curriculum/stages` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Thực thi chức năng cốt lõi của tính năng `FEAT-CURRICULUM-001` |
| `GET` | `GET /api/v1/curriculum/stages/:id` | Mọi tài khoản đăng nhập (`auth`) | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

```typescript
export interface GetUnitDetailQueryDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  unitId: string (UUID / CUID, required, route param);\n  includeVocabularies: boolean (optional)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

```json
{
    "success": true,
    "data": {
      "unitId": "unit_001_intro",
      "title": "Daily Routine & Habits",
      "stageNumber": 1,
      "cefrLevel": "A1",
      "isUnlocked": true,
      "vocabularyCount": 15,
      "estimatedDurationMinutes": 15
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `403` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/unit-locked",
  "title": "Bài học hiện đang bị khóa",
  "status": 403,
  "detail": "Bạn cần hoàn thành bài học tiền đề trước khi mở khóa bài học này.",
  "instance": "GET /api/v1/curriculum/units/:unitId",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên / Content Editor
    participant UI as Presentation (Curriculum Stage View (memofit-web / memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as CurriculumService
    participant DB as PostgreSQL (learning_paths, path_topics, path_stages, reading_passages)

    Actor->>UI: Thao tác giao diện [API CRUD Lo trinh Hoc va Chang hoc CEFR]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Truy vấn danh mục khóa học, chặng học và bài học CEFR |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `FREE_TIER_DAILY_VOCAB_LIMIT` | `Integer` | `20` | Số lượng từ vựng học viên gói Free được truy cập tối đa mỗi ngày |

---

## Smart Links · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

- Kiểm thử FEAT-CURRICULUM-001: 10 test case `TC-FEAT-CURRICULUM-001-01`…`TC-FEAT-CURRICULUM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/test-spec|FEAT-CURRICULUM-001 · test-spec]]).
- Lịch sử FEAT-CURRICULUM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/changelog|FEAT-CURRICULUM-001 · changelog]]).
- Bảng dữ liệu FEAT-CURRICULUM-001: `learning_paths`, `path_stages`, `path_topics`, `reading_passages`, `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
