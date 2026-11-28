---
id: features-media-feat-media-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01-plan
layer: 2-spoke
keywords: ["FEAT-MEDIA-002", "TASK-P4-08", "memofit-admin", "system_configurations", "/api/v1/media/upload", "giao", "dien", "quan", "tri", "video", "bai", "giang", "bien", "tap", "phu", "song", "ngu", "adm", "vid"]
related_code: ["memofit-admin/src/app/components/media/video-list/video-list.ts", "memofit-admin/src/app/services/video.service.ts"]
ai_links:
  - target: "[[features/media/FEAT-MEDIA-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-MEDIA-002"
  - target: "[[features/media/FEAT-MEDIA-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-MEDIA-002"
---

# Implementation Plan: [FEAT-MEDIA-002] - Giao dien Quan tri Video Bai giang va Bien tap Phu de Song ngu ADM-VID-01

- **Mã tính năng**: `FEAT-MEDIA-002`
- **Task ID**: `TASK-P4-08`
- **Mục tiêu tính năng**: Giao dien Quan tri Video Bai giang va Bien tap Phu de Song ngu ADM-VID-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02
> - Chênh lệch với đặc tả: Video bài giảng không có trong đặc tả; admin vẫn có menu "Video Bài Giảng" (`memofit-admin/src/app/app.routes.ts:54`).
> - Sai lệch với code: Không có thư mục `components/video-editor/`, `subtitle-editor.component.ts`, `/api/v1/admin/videos`. Code thật: `memofit-admin/src/app/components/media/video-list/video-list.ts` (sửa phụ đề trong modal, `video-list.ts:120-163`), `src/app/services/video.service.ts:33-56` gọi `/api/v1/media/videos`. Video nhập bằng URL, không tải tệp video; test-spec R-01/R-02 (đồng bộ phụ đề, tra từ cho học viên) và R-04 (.mp4/.flv, 415) không có trong code. DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: CMS Video trên Admin: tải lên video bài giảng, chỉnh sửa dòng phụ đề song ngữ theo mốc thời gian trực quan.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Timeline Editor Pattern, Video Player Sync Pattern
- **Lý do lựa chọn & Cách áp dụng**: Đồng bộ video player với danh sách phụ đề, bấm vào dòng phụ đề video tự nhảy đến mốc thời gian tương ứng.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
Triển khai chức năng `Giao dien Quan tri Video Bai giang va Bien tap Phu de Song ngu ADM-VID-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/media/video-list/video-list.ts` (+ `.html`) | Hiện có | Danh sách video, form tạo/sửa, modal biên tập phụ đề (route `/dashboard/media/videos`) |
| `memofit-admin/src/app/services/video.service.ts` | Hiện có | Gọi `/api/v1/media/videos` và `/api/v1/media/videos/:id/subtitles` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va
- **Tầng Dữ Liệu**: Kết nối API /api/v1/media/videos và /api/v1/media/videos/:id/subtitles (không có /api/v1/admin/videos). Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-MEDIA-002 Giao dien Quan tri Video Bai giang va

- Đặc tả kỹ thuật FEAT-MEDIA-002: endpoint `/api/v1/media/videos`, `POST /api/v1/media/videos/:id/subtitles`; bảng `interactive_videos`, `video_subtitles`; file chính `memofit-admin/src/app/components/media/video-list/video-list.ts`, `memofit-admin/src/app/services/video.service.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-MEDIA-002] [[features/media/FEAT-MEDIA-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01/technical-spec|FEAT-MEDIA-002 · technical-spec]]).
- Kiểm thử FEAT-MEDIA-002: 10 test case `TC-FEAT-MEDIA-002-01`…`TC-FEAT-MEDIA-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-MEDIA-002] [[features/media/FEAT-MEDIA-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01/test-spec|FEAT-MEDIA-002 · test-spec]]).
- Lịch sử FEAT-MEDIA-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/media/FEAT-MEDIA-002-giao-dien-quan-tri-video-bai-giang-va-bien-tap-phu-de-song-ngu-adm-vid-01/changelog|FEAT-MEDIA-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
