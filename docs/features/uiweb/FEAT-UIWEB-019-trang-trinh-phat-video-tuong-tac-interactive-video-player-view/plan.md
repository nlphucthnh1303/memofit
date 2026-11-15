---
id: features-uiweb-feat-uiweb-019-trang-trinh-phat-video-tuong-tac-interactive-video-player-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-019", "TASK-UIWEB-19", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "trang", "trinh", "phat", "video", "tuong", "tac", "interactive", "player", "view"]
related_code: ["memofit-web/src/features/video/InteractiveVideoPlayerView.tsx", "memofit-web/src/features/video/CustomVideoControls.tsx", "memofit-web/src/features/video/InteractiveSubtitleTrack.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-019-trang-trinh-phat-video-tuong-tac-interactive-video-player-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-019"
  - target: "[[features/uiweb/FEAT-UIWEB-019-trang-trinh-phat-video-tuong-tac-interactive-video-player-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-019"
---

# Implementation Plan: [FEAT-UIWEB-019] - Trang Trinh Phat Video Tuong Tac Interactive Video Player View

- **Mã tính năng**: `FEAT-UIWEB-019`
- **Task ID**: `TASK-UIWEB-19`
- **Mục tiêu tính năng**: Trang Trinh Phat Video Tuong Tac Interactive Video Player View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Trình phát video tương tác: Player tùy chỉnh HTML5, phụ đề song ngữ đồng bộ thời gian thực; bấm vào bất kỳ từ nào trên phụ đề video sẽ tự dừng và mở popover tra từ.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
- **Frontend Pattern**: Compound Video Player, RAF Subtitle Synchronization, Auto-pause On Word Click
- **Lý do lựa chọn & Cách áp dụng**: Đồng bộ mili-giây giữa video và phụ đề, tương tác tra từ ngay trên khung hình xem bài giảng.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Trinh Phat Video Tuong Tac Interactive Video Player View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Phụ đề chữ trắng viền đen chống lóa, click từ phụ đề không làm che khuất video controls..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
- Tương tác với State Management: Video source URL, subtitle cues JSON array, currentTime, isPaused..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/video/InteractiveVideoPlayerView.tsx` | Tạo mới | Trang xem video bài giảng tương tác |
| `memofit-web/src/features/video/CustomVideoControls.tsx` | Tạo mới | Thanh điều khiển: Play/Pause, tua 5s, âm lượng, chọn ngôn ngữ phụ đề |
| `memofit-web/src/features/video/InteractiveSubtitleTrack.tsx` | Tạo mới | Khung phụ đề song ngữ hiển thị dưới video có thể click từng từ |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video
- **Tầng Trình Diễn**: Phụ đề chữ trắng viền đen chống lóa, click từ phụ đề không làm che khuất video controls..
- **Tầng Logic & State**: Video source URL, subtitle cues JSON array, currentTime, isPaused..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-019 Trang Trinh Phat Video Tuong Tac Interactive Video

- Đặc tả kỹ thuật FEAT-UIWEB-019: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/video/InteractiveVideoPlayerView.tsx`, `memofit-web/src/features/video/CustomVideoControls.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-019] [[features/uiweb/FEAT-UIWEB-019-trang-trinh-phat-video-tuong-tac-interactive-video-player-view/technical-spec|FEAT-UIWEB-019 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-019: 10 test case `TC-FEAT-UIWEB-019-01`…`TC-FEAT-UIWEB-019-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-019] [[features/uiweb/FEAT-UIWEB-019-trang-trinh-phat-video-tuong-tac-interactive-video-player-view/test-spec|FEAT-UIWEB-019 · test-spec]]).
- Lịch sử FEAT-UIWEB-019: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-019-trang-trinh-phat-video-tuong-tac-interactive-video-player-view/changelog|FEAT-UIWEB-019 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
