---
id: features-media-feat-media-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac-plan
layer: 2-spoke
keywords: ["FEAT-MEDIA-001", "TASK-P4-07", "memofit-api", "interactive_videos", "system_configurations", "/api/v1/videos", "/api/v1/videos/:id/subtitles.", "/api/v1/media/videos", "/api/v1/media/upload", "api", "quan", "video", "bai", "giang", "phu", "song", "ngu", "tuong", "tac"]
related_code: ["memofit-api/src/routes/media.route.js", "memofit-api/src/controllers/media.controller.js", "memofit-api/src/middleware/upload.middleware.js"]
ai_links:
  - target: "[[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-MEDIA-001"
  - target: "[[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-MEDIA-001"
---

# Implementation Plan: [FEAT-MEDIA-001] - API Quan ly Video Bai giang va Phu de Song ngu Tuong tac

- **Mã tính năng**: `FEAT-MEDIA-001`
- **Task ID**: `TASK-P4-07`
- **Mục tiêu tính năng**: API Quan ly Video Bai giang va Phu de Song ngu Tuong tac
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ADM-05 (riêng phần tải tệp), BR-SYS-02
> - Chênh lệch với đặc tả: Video bài giảng song ngữ không có trong đặc tả; web không còn render trình phát (`memofit-web/src/features/video/VideoView.tsx` không được import trong `src/App.tsx`), FEAT-MEDIA-003 đã xóa. `POST /api/v1/media/upload` phục vụ BR-ADM-05 nhưng chỉ nhận ảnh, chưa nhận tệp âm thanh Listening.
> - Sai lệch với code: Không có `video.service.js`, `video.controller.js`, `video.routes.js`, `/api/v1/videos`, `/api/v1/videos/:id/subtitles`, bảng `media_files`, biến `UPLOAD_DIR`, `MAX_FILE_SIZE_MB`, khóa `IMAGE_WEBP_QUALITY`. Code thật: `memofit-api/src/routes/media.route.js:16-23`, `src/controllers/media.controller.js`, bảng `interactive_videos`, `video_subtitles` (`prisma/schema.prisma:572-594`). Upload chỉ jpg/jpeg/png/webp ≤ 2 MB, trường `image`, quyền `STAFF_CONTENT`, trả `{ url }` (`src/middleware/upload.middleware.js:21-44`, `media.controller.js:5-13`), không nhận mp3 và không mở cho LEARNER. DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`). Mục changelog 2026-11-15 chép nội dung đề thi, "Hoàn thành" chưa được kiểm chứng.
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản lý video bài giảng và đồng bộ phụ đề song ngữ Anh-Việt theo mốc thời gian (timeline VTT/SRT) trong interactive_videos.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- **Backend Pattern**: Repository-Service Pattern, Subtitle Parser (VTT/SRT), Timecode Indexing
- **Frontend Pattern**: N/A (Backend Media API)
- **Lý do lựa chọn & Cách áp dụng**: Lưu trữ cấu trúc phụ đề JSON có gắn kèm mảng ID từ vựng tương ứng để tra cứu nhanh khi đang xem video.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
Triển khai chức năng `API Quan ly Video Bai giang va Phu de Song ngu Tuong tac` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/routes/media.route.js` | Hiện có | Routes /api/v1/media/upload và /api/v1/media/videos |
| `memofit-api/src/controllers/media.controller.js` | Hiện có | CRUD interactive_videos, ghi đè video_subtitles, trả URL ảnh tải lên |
| `memofit-api/src/middleware/upload.middleware.js` | Hiện có | Multer lưu ảnh vào `uploads/`, giới hạn 2 MB |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- **Tầng Dữ Liệu**: GET /api/v1/media/videos, GET /api/v1/media/videos/:id (kèm subtitles), POST/PUT/DELETE /api/v1/media/videos, POST /api/v1/media/videos/:id/subtitles, POST /api/v1/media/upload. Có trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

- Đặc tả kỹ thuật FEAT-MEDIA-001: endpoint `GET /api/v1/media/videos/:id`, `POST /api/v1/media/videos/:id/subtitles`, `POST /api/v1/media/upload`; bảng `interactive_videos`, `video_subtitles`; file chính `memofit-api/src/routes/media.route.js`, `memofit-api/src/controllers/media.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-MEDIA-001] [[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/technical-spec|FEAT-MEDIA-001 · technical-spec]]).
- Kiểm thử FEAT-MEDIA-001: 10 test case `TC-FEAT-MEDIA-001-01`…`TC-FEAT-MEDIA-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-MEDIA-001] [[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/test-spec|FEAT-MEDIA-001 · test-spec]]).
- Lịch sử FEAT-MEDIA-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/media/FEAT-MEDIA-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac/changelog|FEAT-MEDIA-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
