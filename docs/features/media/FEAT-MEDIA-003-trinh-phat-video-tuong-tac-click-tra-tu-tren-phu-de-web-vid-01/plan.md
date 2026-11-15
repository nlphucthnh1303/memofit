---
id: features-media-feat-media-003-trinh-phat-video-tuong-tac-click-tra-tu-tren-phu-de-web-vid-01-plan
layer: 2-spoke
keywords: ["FEAT-MEDIA-003", "TASK-P4-09", "memofit-web", "system_configurations", "/api/v1/media/upload", "trinh", "phat", "video", "tuong", "tac", "click", "tra", "tren", "phu", "web", "vid"]
related_code: ["memofit-web/src/features/video/InteractiveVideoPlayer.tsx", "memofit-web/src/features/video/SynchronizedSubtitle.tsx", "memofit-web/src/features/video/useVideoSync.ts"]
ai_links:
  - target: "[[features/media/FEAT-MEDIA-003-trinh-phat-video-tuong-tac-click-tra-tu-tren-phu-de-web-vid-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-MEDIA-003"
  - target: "[[features/media/FEAT-MEDIA-003-trinh-phat-video-tuong-tac-click-tra-tu-tren-phu-de-web-vid-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-MEDIA-003"
---

# Implementation Plan: [FEAT-MEDIA-003] - Trinh phat Video Tuong tac Click Tra tu tren Phu de WEB-VID-01

- **Mã tính năng**: `FEAT-MEDIA-003`
- **Task ID**: `TASK-P4-09`
- **Mục tiêu tính năng**: Trinh phat Video Tuong tac Click Tra tu tren Phu de WEB-VID-01
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Trình phát video tương tác: phụ đề chạy đồng bộ thời gian thực; học viên bấm vào bất kỳ từ nào trên phụ đề video sẽ tạm dừng và mở popover tra từ.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Compound Component Pattern (Video Player + Subtitle Overlay + Popover), RequestAnimationFrame Sync
- **Lý do lựa chọn & Cách áp dụng**: Đồng bộ phụ đề mượt mà theo mili-giây, cơ chế auto-pause khi tương tác tra từ và resume khi đóng popover.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
Triển khai chức năng `Trinh phat Video Tuong tac Click Tra tu tren Phu de WEB-VID-01` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/video/InteractiveVideoPlayer.tsx` | Tạo mới/Sửa | Trình phát video tùy chỉnh HTML5 video element |
| `memofit-web/src/features/video/SynchronizedSubtitle.tsx` | Tạo mới | Overlay hiển thị phụ đề tương tác có thể click từng từ |
| `memofit-web/src/features/video/useVideoSync.ts` | Tạo mới | Custom hook quản lý timeupdate và subtitle cue hiện tại |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu
- **Tầng Dữ Liệu**: Gọi API /api/v1/videos/:id. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-MEDIA-003 Trinh phat Video Tuong tac Click Tra tu

- Đặc tả kỹ thuật FEAT-MEDIA-003: endpoint `POST /api/v1/media/upload`; bảng `system_configurations`; file chính `memofit-web/src/features/video/InteractiveVideoPlayer.tsx`, `memofit-web/src/features/video/SynchronizedSubtitle.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-MEDIA-003] [[features/media/FEAT-MEDIA-003-trinh-phat-video-tuong-tac-click-tra-tu-tren-phu-de-web-vid-01/technical-spec|FEAT-MEDIA-003 · technical-spec]]).
- Kiểm thử FEAT-MEDIA-003: 10 test case `TC-FEAT-MEDIA-003-01`…`TC-FEAT-MEDIA-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-MEDIA-003] [[features/media/FEAT-MEDIA-003-trinh-phat-video-tuong-tac-click-tra-tu-tren-phu-de-web-vid-01/test-spec|FEAT-MEDIA-003 · test-spec]]).
- Lịch sử FEAT-MEDIA-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/media/FEAT-MEDIA-003-trinh-phat-video-tuong-tac-click-tra-tu-tren-phu-de-web-vid-01/changelog|FEAT-MEDIA-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
