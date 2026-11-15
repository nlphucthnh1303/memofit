---
id: features-uiweb-feat-uiweb-018-trang-danh-sach-video-bai-giang-video-library-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-018", "TASK-UIWEB-18", "memofit-web", "interactive_videos", "system_configurations", "/api/v1/media/videos", "/api/v1/user-profiles/dashboard", "trang", "danh", "sach", "video", "bai", "giang", "library", "view"]
related_code: ["memofit-web/src/features/video/VideoLibraryView.tsx", "memofit-web/src/features/video/VideoCardItem.tsx", "memofit-web/src/features/video/VideoCategoryTabs.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-018-trang-danh-sach-video-bai-giang-video-library-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-018"
  - target: "[[features/uiweb/FEAT-UIWEB-018-trang-danh-sach-video-bai-giang-video-library-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-018"
---

# Implementation Plan: [FEAT-UIWEB-018] - Trang Danh Sach Video Bai Giang Video Library View

- **Mã tính năng**: `FEAT-UIWEB-018`
- **Task ID**: `TASK-UIWEB-18`
- **Mục tiêu tính năng**: Trang Danh Sach Video Bai Giang Video Library View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Thư viện video bài giảng ngắn: Lưới thẻ video có ảnh thumbnail, badge độ dài thời gian, phân loại theo cấp độ CEFR và chủ đề.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
- **Frontend Pattern**: Media Grid Card Pattern, Category Filter Bar, Aspect Ratio Container
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị video dạng lưới chuẩn 16:9, hover phóng to nhẹ thẻ video.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Danh Sach Video Bai Giang Video Library View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Thumbnail giữ tỷ lệ 16:9 sắc nét, nút Play icon nổi trên nền mờ khi hover..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
- Tương tác với State Management: Tải danh sách interactive_videos từ API /api/v1/videos..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/video/VideoLibraryView.tsx` | Tạo mới | Trang thư viện video bài giảng |
| `memofit-web/src/features/video/VideoCardItem.tsx` | Tạo mới | Thẻ video chứa thumbnail, badge thời gian, tiêu đề và cấp độ CEFR |
| `memofit-web/src/features/video/VideoCategoryTabs.tsx` | Tạo mới | Tabs chuyển đổi chủ đề video (Giao tiếp, Ngữ pháp, Phát âm) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library
- **Tầng Trình Diễn**: Thumbnail giữ tỷ lệ 16:9 sắc nét, nút Play icon nổi trên nền mờ khi hover..
- **Tầng Logic & State**: Tải danh sách interactive_videos từ API /api/v1/videos..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-018 Trang Danh Sach Video Bai Giang Video Library

- Đặc tả kỹ thuật FEAT-UIWEB-018: endpoint `GET /api/v1/media/videos`, `GET /api/v1/user-profiles/dashboard`; bảng `interactive_videos`, `system_configurations`; file chính `memofit-web/src/features/video/VideoLibraryView.tsx`, `memofit-web/src/features/video/VideoCardItem.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-018] [[features/uiweb/FEAT-UIWEB-018-trang-danh-sach-video-bai-giang-video-library-view/technical-spec|FEAT-UIWEB-018 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-018: 10 test case `TC-FEAT-UIWEB-018-01`…`TC-FEAT-UIWEB-018-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-018] [[features/uiweb/FEAT-UIWEB-018-trang-danh-sach-video-bai-giang-video-library-view/test-spec|FEAT-UIWEB-018 · test-spec]]).
- Lịch sử FEAT-UIWEB-018: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-018-trang-danh-sach-video-bai-giang-video-library-view/changelog|FEAT-UIWEB-018 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
