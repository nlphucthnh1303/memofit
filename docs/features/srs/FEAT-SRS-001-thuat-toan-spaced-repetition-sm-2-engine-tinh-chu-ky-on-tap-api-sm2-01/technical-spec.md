---
id: features-srs-feat-srs-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01-technical-spec
layer: 2-spoke
keywords: ["FEAT-SRS-001", "TASK-P4-01", "memofit-api", "system_configurations", "user_vocabulary_progress", "/api/v1/client/srs/due-words", "/api/v1/client/srs/review.", "/api/v1/srs/due-words", "/api/v1/srs/review", "thuat", "toan", "spaced", "repetition", "engine", "tinh", "chu", "tap", "api", "sm2"]
related_code: ["memofit-api/src/services/sm2.service.js", "memofit-api/src/controllers/user_vocabulary_progress.controller.js", "memofit-api/src/validators/admin.validators.js", "memofit-api/src/routes/user_vocabulary_progress.route.js"]
ai_links: []
---

# Technical Specification: [FEAT-SRS-001] - Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01

- **Mã tính năng**: `FEAT-SRS-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng`
- **Đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01` (`FEAT-SRS-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: SuperMemo-2 (SM-2) Spaced Repetition Engine, Next Review Queue Calculator.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET /api/v1/user-vocabulary-progress/due, POST /api/v1/user-vocabulary-progress/review, user_vocabulary_progress table (SM-2: repetitions, interval_days, ease_factor)`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/user-vocabulary-progress/review` | Mọi tài khoản đăng nhập (`auth`) | Thực thi chức năng cốt lõi của tính năng `FEAT-SRS-001` |
| `GET` | `GET /api/v1/user-vocabulary-progress/due` | Mọi tài khoản đăng nhập (`auth`) | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

```typescript
export interface SrsReviewSubmissionDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  vocabularyId: string (required);\n  quality: number (integer 0-5, required, where 0=Blackout, 5=Perfect)
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

```json
{
    "success": true,
    "data": {
      "vocabularyId": "voc_90218",
      "repetition": 3,
      "easeFactor": 2.6,
      "intervalDays": 6,
      "nextReviewAt": "2026-11-16T15:00:00.000Z",
      "masteryLevel": "MEMORIZED"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `400` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/invalid-quality-score",
  "title": "Điểm đánh giá chất lượng ghi nhớ không hợp lệ",
  "status": 400,
  "detail": "Chỉ số quality của thuật toán SM-2 bắt buộc là số nguyên nằm trong khoảng từ 0 đến 5.",
  "instance": "POST /api/v1/srs/review",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Học Viên / Scheduler
    participant UI as Presentation (Flashcard SRS Session View (memofit-web))
    participant Guard as Middleware & Security Guards
    participant Service as SpacedRepetitionService
    participant DB as PostgreSQL (user_vocabulary_progress, user_streak_history)

    Actor->>UI: Thao tác giao diện [Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu trữ lịch sử đánh giá SM-2 và ngày đến hạn ôn tập |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `SM2_MASTERED_INTERVAL_DAYS` | `Integer` | `21` | Khoảng cách (ngày) để coi một từ là đã thuộc (`status = mastered`); EF khởi tạo 2.5 là hằng số trong `memofit-api/src/services/sm2.service.js:6`, không đọc từ cấu hình |
| `SRS_MAX_INTERVAL_DAYS` | `Integer` | `365` | Trần khoảng cách ôn tập; EF tối thiểu 1.3 là hằng số trong `sm2.service.js:7`, không đọc từ cấu hình |

---

## Smart Links · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

- Kiểm thử FEAT-SRS-001: 10 test case `TC-FEAT-SRS-001-01`…`TC-FEAT-SRS-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/test-spec|FEAT-SRS-001 · test-spec]]).
- Lịch sử FEAT-SRS-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/changelog|FEAT-SRS-001 · changelog]]).
- Bảng dữ liệu FEAT-SRS-001: `system_configurations`, `user_vocabulary_progress` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
