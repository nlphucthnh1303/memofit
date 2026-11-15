---
id: features-media-feat-media-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac-technical-spec
layer: 2-spoke
keywords: ["FEAT-MEDIA-001", "TASK-P4-07", "memofit-api", "interactive_videos", "system_configurations", "/api/v1/videos", "/api/v1/videos/:id/subtitles.", "/api/v1/media/videos", "/api/v1/media/upload", "api", "quan", "video", "bai", "giang", "phu", "song", "ngu", "tuong", "tac"]
related_code: ["memofit-api/src/services/video.service.js", "memofit-api/src/controllers/video.controller.js", "memofit-api/src/routes/video.routes.js"]
ai_links: []
---

# Technical Specification: [FEAT-MEDIA-001] - API Quan ly Video Bai giang va Phu de Song ngu Tuong tac

- **Mã tính năng**: `FEAT-MEDIA-001`
- **Phân hệ**: `memofit-api` | **Sprint**: `Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng`
- **Đường găng**: 🟢 **[NORMAL]** | **Bán kính tác động**: **`MEDIUM`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ Sơ Đồ Luồng Dữ Liệu Toàn Cục · Chuẩn Hóa API RESTful · Từ Điển Biến Môi Trường.

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `API Quan ly Video Bai giang va Phu de Song ngu Tuong tac` (`FEAT-MEDIA-001`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: Multer Storage Engine, Sharp Image Compression, HTTP Range Audio Streaming.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `GET/POST /api/v1/media/videos, videos, subtitles tables (bilingual synchronized cues)`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

### 2.1. Danh Sách Endpoint & Phương Thức HTTP · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `POST /api/v1/media/upload` | `LEARNER / USER` | Thực thi chức năng cốt lõi của tính năng `FEAT-MEDIA-001` |
| `GET` | `POST /api/v1/media/upload` | `LEARNER / USER` | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

```typescript
export interface UploadMediaFormData (multipart/form-data) {
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  file: binary (mp3 / png / jpg / webp, required);\n  category: 'VOCABULARY_AUDIO' | 'TOPIC_BANNER'
}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

```json
{
    "success": true,
    "data": {
      "id": "med_10293",
      "originalName": "perseverance.mp3",
      "url": "https://cdn.memofit.vn/audio/perseverance.mp3",
      "mimeType": "audio/mpeg",
      "sizeBytes": 48291,
      "checksum": "sha256:7f8a9b..."
    },
    "timestamp": "2026-11-10T15:00:00.000Z"
  }
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `415` với định dạng chuẩn `application/problem+json`:

```json
{
  "type": "https://api.memofit.vn/errors/unsupported-media-type",
  "title": "Định dạng tệp tin tải lên không được hỗ trợ",
  "status": 415,
  "detail": "Chỉ chấp nhận các tệp âm thanh định dạng .mp3 và hình ảnh định dạng .webp, .png, .jpg.",
  "instance": "POST /api/v1/media/upload",
  "timestamp": "2026-11-10T15:00:00.000Z"
}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

```mermaid
sequenceDiagram
    autonumber
    actor Actor as Admin / Học Viên
    participant UI as Presentation (Media Uploader / Audio Player (memofit-web / memofit-admin))
    participant Guard as Middleware & Security Guards
    participant Service as MediaStorageService
    participant DB as PostgreSQL (media_files)

    Actor->>UI: Thao tác giao diện [API Quan ly Video Bai giang va Phu de Song ngu Tuong tac]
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

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `UPLOAD_DIR` | `memofit-api` | `String` | Không | `uploads/` | Thư mục lưu trữ media trên máy chủ |
| `MAX_FILE_SIZE_MB` | `memofit-api` | `Number` | Không | `10` | Dung lượng tối đa của tệp tải lên (10 MB) |

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
| `IMAGE_WEBP_QUALITY` | `Integer` | `85` | Tỷ lệ nén ảnh WebP tối ưu hóa băng thông |

---

## Smart Links · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

- Kiểm thử FEAT-MEDIA-001: 10 test case `TC-FEAT-MEDIA-001-01`…`TC-FEAT-MEDIA-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([AUTO-SKIP] [[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/test-spec|FEAT-MEDIA-001 · test-spec]]).
- Lịch sử FEAT-MEDIA-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/changelog|FEAT-MEDIA-001 · changelog]]).
- Bảng dữ liệu FEAT-MEDIA-001: `interactive_videos`, `system_configurations` thuộc schema 28 bảng ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
- Chuẩn API: endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json` ([AUTO-SKIP] [[architecture/api-standards|api-standards]]).
- Cấu hình: mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode ([AUTO-SKIP] [[architecture/environment-variables-dictionary|environment-variables-dictionary]]).
