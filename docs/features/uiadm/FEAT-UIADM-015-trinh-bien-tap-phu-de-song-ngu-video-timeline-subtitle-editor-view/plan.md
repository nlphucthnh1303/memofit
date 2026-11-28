---
id: features-uiadm-feat-uiadm-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-015", "TASK-UIADM-15", "memofit-admin", "system_configurations", "/api/v1/admin/videos/:id/subtitles", "/api/v1/admin/videos/:id/subtitles..", "/api/v1/media/videos/:id/subtitles", "/api/v1/dashboard/admin-summary", "trinh", "bien", "tap", "phu", "song", "ngu", "video", "timeline", "subtitle", "editor", "view"]
related_code: ["memofit-admin/src/app/components/media/video-list/video-list.ts", "memofit-admin/src/app/components/media/video-list/video-list.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-015"
  - target: "[[features/uiadm/FEAT-UIADM-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-015"
---

# Implementation Plan: [FEAT-UIADM-015] - Trinh Bien Tap Phu De Song Ngu Video Timeline Subtitle Editor View

- **Mã tính năng**: `FEAT-UIADM-015`
- **Task ID**: `TASK-UIADM-15`
- **Mục tiêu tính năng**: Trinh Bien Tap Phu De Song Ngu Video Timeline Subtitle Editor View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02 (đặc tả không có BR nào cho phụ đề video)
> - Chênh lệch với đặc tả: phụ đề song ngữ cho video không có trong đặc tả; video không còn hiển thị cho học viên (xem FEAT-UIADM-014).
> - Sai lệch với code: không có component riêng (`video-subtitle-editor`, `subtitle-cue-row` không tồn tại); trình sửa phụ đề là modal trong `memofit-admin/src/app/components/media/video-list/video-list.ts:120-168` và `video-list.html:138-193`, chỉ là danh sách cue (start, end, EN, VI) nhập số tay: không có video preview, không nhảy theo mốc thời gian, không tự cuộn. API thật: nạp bằng `GET /api/media/videos/:id`, lưu bằng `POST /api/media/videos/:id/subtitles` (`memofit-api/src/routes/media.route.js:23`); không có `GET/PUT /api/v1/admin/videos/:id/subtitles`. Changelog ghi "Hoàn thành" bằng câu chung của Sprint 6 (đã đính chính).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Trình biên tập phụ đề song ngữ: Video preview góc trái, Timeline phụ đề góc phải; click mốc thời gian video tự nhảy đến vị trí đó, sửa lời tiếng Anh và tiếng Việt.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
- **Frontend Pattern**: Synchronized Timeline Editor, Dual Subtitle Inputs, Video Timecode Sync
- **Lý do lựa chọn & Cách áp dụng**: Giúp biên tập viên dễ dàng khớp mốc thời gian nói và bản dịch tiếng Việt chuẩn xác.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
Xây dựng giao diện thực tế hoàn chỉnh cho `Trinh Bien Tap Phu De Song Ngu Video Timeline Subtitle Editor View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Dòng phụ đề đang chạy được làm nổi viền sáng tự động cuộn theo video..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
- Tương tác với State Management: `GET /api/media/videos/:id` (nạp cue), `POST /api/media/videos/:id/subtitles` (ghi đè toàn bộ cue).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/media/video-list/video-list.ts` | Đã có (modal phụ đề nằm trong trang danh sách video) | Trình biên tập timeline phụ đề video |
| `memofit-admin/src/app/components/media/video-list/video-list.html` | Đã có (chưa có cột Video Player) | Giao diện 2 cột: Video Player và Danh sách Cues phụ đề |
| `memofit-admin/src/app/components/media/subtitle-cue-row.component.ts` | Chưa có trong code (dòng cue viết trực tiếp trong `video-list.html`) | Dòng biên tập mốc thời gian (start, end, enText, viText) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video
- **Tầng Trình Diễn**: Dòng phụ đề đang chạy được làm nổi viền sáng tự động cuộn theo video..
- **Tầng Logic & State**: `GET /api/media/videos/:id` (nạp cue), `POST /api/media/videos/:id/subtitles` (ghi đè toàn bộ cue).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-015 Trinh Bien Tap Phu De Song Ngu Video

- Đặc tả kỹ thuật FEAT-UIADM-015: endpoint `GET /api/media/videos/:id` (nạp cue), `POST /api/media/videos/:id/subtitles` (ghi đè toàn bộ cue); bảng `video_subtitles`, `interactive_videos`; file chính `memofit-admin/src/app/components/media/video-list/video-list.ts`, `memofit-admin/src/app/components/media/video-list/video-list.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-015] [[features/uiadm/FEAT-UIADM-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view/technical-spec|FEAT-UIADM-015 · technical-spec]]).
- Kiểm thử FEAT-UIADM-015: 10 test case `TC-FEAT-UIADM-015-01`…`TC-FEAT-UIADM-015-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-015] [[features/uiadm/FEAT-UIADM-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view/test-spec|FEAT-UIADM-015 · test-spec]]).
- Lịch sử FEAT-UIADM-015: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-015-trinh-bien-tap-phu-de-song-ngu-video-timeline-subtitle-editor-view/changelog|FEAT-UIADM-015 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
