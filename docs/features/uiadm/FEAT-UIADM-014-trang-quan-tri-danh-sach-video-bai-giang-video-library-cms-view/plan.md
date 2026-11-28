---
id: features-uiadm-feat-uiadm-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-014", "TASK-UIADM-14", "memofit-admin", "system_configurations", "/api/v1/admin/videos", "/api/v1/admin/videos/upload..", "/api/v1/media/videos", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "danh", "sach", "video", "bai", "giang", "library", "cms", "view"]
related_code: ["memofit-admin/src/app/components/media/video-list/video-list.ts", "memofit-admin/src/app/components/media/video-list/video-list.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-014"
  - target: "[[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-014"
---

# Implementation Plan: [FEAT-UIADM-014] - Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View

- **Mã tính năng**: `FEAT-UIADM-014`
- **Task ID**: `TASK-UIADM-14`
- **Mục tiêu tính năng**: Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02 (đặc tả không có BR nào cho Video bài giảng)
> - Chênh lệch với đặc tả: Video bài giảng song ngữ không có trong đặc tả. Web không còn hiển thị video (`memofit-web/src/features/video/VideoView.tsx` không được import ở đâu); e2e bỏ qua với lý do "Out of MVP scope" (`e2e/specs/04-video-bilingual-subtitles.spec.ts:5`). Trường "Cấp độ CEFR" (`video-list.html:113`) dùng thang CEFR (OQ-05).
> - Sai lệch với code: file thật là `memofit-admin/src/app/components/media/video-list/video-list.ts` (route `/dashboard/media/videos`, `memofit-admin/src/app/app.routes.ts:54`), không có `video-cms-list.component.*` (đã sửa File Matrix); API thật `GET/POST /api/media/videos`, `PUT/DELETE /api/media/videos/:id` (`memofit-api/src/routes/media.route.js:18-22`), không có `/api/v1/admin/videos` hay `/upload`; video thêm bằng URL (`video-list.html:108`), `POST /api/media/upload` chỉ nhận ảnh (`media.route.js:16`); nút Header là "Thêm video bài giảng" (`video-list.html:9`); bảng thật `interactive_videos`, `video_subtitles`. Trạng thái ghi `Planned` trong khi code đã có.
> - Điểm chờ chốt: OQ-19 (giữ, đóng băng hay gỡ Video), OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: CMS Video bài giảng: Danh sách video, thời lượng, chủ đề, nút 'Tải Lên Video Mới' trên Header, nút mở trình biên tập phụ đề.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
- **Frontend Pattern**: Page Header Action Layout, Video Table List, Status Badge
- **Lý do lựa chọn & Cách áp dụng**: Nút Tải lên luôn cố định trên Header điều hướng theo quy chuẩn.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Danh Sach Video Bai Giang Video Library CMS View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút 'Tải Lên Video Mới' nằm trên Header điều hướng..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
- Tương tác với State Management: `GET /api/media/videos`, `POST /api/media/videos`, `PUT /api/media/videos/:id`, `DELETE /api/media/videos/:id` (thêm video bằng URL, không có API tải tệp video).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/media/video-list/video-list.ts` | Đã có | Bảng quản lý video bài giảng |
| `memofit-admin/src/app/components/media/video-list/video-list.html` | Đã có | Template bảng video chuẩn Header Action |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang
- **Tầng Trình Diễn**: Nút 'Tải Lên Video Mới' nằm trên Header điều hướng..
- **Tầng Logic & State**: `GET /api/media/videos`, `POST /api/media/videos`, `PUT /api/media/videos/:id`, `DELETE /api/media/videos/:id` (thêm video bằng URL, không có API tải tệp video).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-014 Trang Quan Tri Danh Sach Video Bai Giang

- Đặc tả kỹ thuật FEAT-UIADM-014: endpoint `GET /api/media/videos`, `POST /api/media/videos`, `PUT /api/media/videos/:id`, `DELETE /api/media/videos/:id` (thêm video bằng URL, không có API tải tệp video); bảng `interactive_videos`, `video_subtitles`; file chính `memofit-admin/src/app/components/media/video-list/video-list.ts`, `memofit-admin/src/app/components/media/video-list/video-list.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-014] [[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/technical-spec|FEAT-UIADM-014 · technical-spec]]).
- Kiểm thử FEAT-UIADM-014: 10 test case `TC-FEAT-UIADM-014-01`…`TC-FEAT-UIADM-014-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-014] [[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/test-spec|FEAT-UIADM-014 · test-spec]]).
- Lịch sử FEAT-UIADM-014: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-014-trang-quan-tri-danh-sach-video-bai-giang-video-library-cms-view/changelog|FEAT-UIADM-014 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
