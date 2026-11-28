---
id: features-vocabulary-feat-vocabulary-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02-technical-spec
layer: 2-spoke
keywords: ["FEAT-VOCABULARY-003", "TASK-P2-06", "memofit-admin", "system_configurations", "vocabularies", "/api/v1/vocabularies/batch", "/api/v1/vocabularies/bulk-import", "/api/v1/vocabularies", "chuc", "nang", "nhap", "vung", "hang", "loat", "qua", "excel", "json", "adm", "voc"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html"]
ai_links: []
---

# Technical Specification: [FEAT-VOCABULARY-003] - Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02

- **Mã tính năng**: `FEAT-VOCABULARY-003`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`MEDIUM`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02` (`FEAT-VOCABULARY-003`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Repository Pattern, Stream Excel Parser (xlsx), Audio CDN Caching Layer.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `POST /api/v1/vocabularies/import/preview, POST /api/v1/vocabularies/import/confirm, ExcelJS (chỉ .xlsx)`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/vocabularies/import/confirm` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Thực thi chức năng cốt lõi của tính năng `FEAT-VOCABULARY-003` |
| `POST` | `POST /api/v1/vocabularies/import/preview` | `STAFF_CONTENT` (SUPER_ADMIN, ADMIN, MODERATOR) | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

```typescript
export interface CreateVocabularyDTO {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  word: string (min 1, max 100, required);\n  phonetic: string (IPA standard);\n  partOfSpeech: 'noun' | 'verb' | 'adj';\n  definitionVi: string;\n  exampleSentence: string
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

```json
{
    "success": true,
    "data": {
      "id": "voc_90218",
      "word": "perseverance",
      "phonetic": "/ˌpɜː.sɪˈvɪə.rəns/",
      "partOfSpeech": "noun",
      "definitionVi": "Sự kiên trì, bền chí",
      "audioUrl": "https://cdn.memofit.vn/audio/perseverance.mp3",
      "cefrLevel": "B2"
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `409` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/duplicate-word",
  "title": "Từ vựng đã tồn tại trong từ điển hệ thống",
  "status": 409,
  "detail": "Từ 'perseverance' với từ loại 'noun' đã được định nghĩa trong từ điển.",
  "instance": "POST /api/v1/vocabularies",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin Quản Trị / Học Viên
    participant UI as Presentation (Vocabulary Manager View (memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as VocabularyService & ExcelImportService
    participant DB as PostgreSQL (vocabularies, collections, user_saved_vocabularies)

    Actor->>UI: Thao tác giao diện [Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | `memofit-api` | `URI` | Có (Secret) | `postgresql://user:pass@localhost:5432/memofit_db` | Lưu trữ ngân hàng 10,000+ từ vựng và bảng phiên âm IPA |
| `UPLOAD_DIR` | `memofit-api` | `String` | Không | `uploads/` | Thư mục lưu trữ file Excel mẫu và audio phát âm cục bộ |
| `MAX_FILE_SIZE_MB` | `memofit-api` | `Number` | Không | `10` | Dung lượng tối đa file Excel import |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `FREE_TIER_DAILY_VOCAB_LIMIT` | `Integer` | `20` | Giới hạn số lượng từ mới nạp vào sổ tay mỗi ngày cho tài khoản Free |

---

## Smart Links · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

- Kiểm thử FEAT-VOCABULARY-003: 10 test case `TC-FEAT-VOCABULARY-003-01`…`TC-FEAT-VOCABULARY-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/test-spec|FEAT-VOCABULARY-003 · test-spec]]).
- Lịch sử FEAT-VOCABULARY-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/changelog|FEAT-VOCABULARY-003 · changelog]]).
- Bảng dữ liệu FEAT-VOCABULARY-003: `system_configurations`, `vocabularies` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
