---
id: features-uiweb-feat-uiweb-007-trang-ban-do-lo-trinh-saga-map-roadmap-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-007", "TASK-UIWEB-07", "memofit-web", "system_configurations", "/api/v1/curriculum/roadmap", "/api/v1/user-profiles/dashboard", "trang", "ban", "trinh", "saga", "map", "roadmap", "view"]
related_code: ["memofit-web/src/features/roadmap/SagaMapRoadmapView.tsx", "memofit-web/src/features/roadmap/RoadmapPathSvg.tsx", "memofit-web/src/features/roadmap/UnitNodeCard.tsx", "memofit-web/src/features/roadmap/UnitPreviewModal.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-007-trang-ban-do-lo-trinh-saga-map-roadmap-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-007"
  - target: "[[features/uiweb/FEAT-UIWEB-007-trang-ban-do-lo-trinh-saga-map-roadmap-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-007"
---

# Implementation Plan: [FEAT-UIWEB-007] - Trang Ban Do Lo Trinh Saga Map Roadmap View

- **Mã tính năng**: `FEAT-UIWEB-007`
- **Task ID**: `TASK-UIWEB-07`
- **Mục tiêu tính năng**: Trang Ban Do Lo Trinh Saga Map Roadmap View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Trang chủ học viên cốt lõi: Cây bài học uốn lượn mở khóa từng Unit theo chuẩn CEFR, SVG curved line rendering, node animation.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
- **Frontend Pattern**: SVG Curved Path Generator, Compound Node Pattern, Framer Motion Scroll Spy
- **Lý do lựa chọn & Cách áp dụng**: Hiển thị lộ trình học trực quan thanh lịch, cuộn mượt mà đến Unit hiện tại đang học.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Ban Do Lo Trinh Saga Map Roadmap View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Node Unit uốn lượn nhịp nhàng theo chu kỳ sin/cos, màu sắc dịu mắt, hover hiển thị tên bài học nhỏ gọn..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
- Tương tác với State Management: RoadmapView nạp lộ trình từ /api/v1/client/paths/current, lưu vào roadmapStore..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/roadmap/SagaMapRoadmapView.tsx` | Tạo mới | Trang chủ bản đồ lộ trình học |
| `memofit-web/src/features/roadmap/RoadmapPathSvg.tsx` | Tạo mới | Vẽ đường nối uốn lượn giữa các Unit bằng SVG cubic bezier |
| `memofit-web/src/features/roadmap/UnitNodeCard.tsx` | Tạo mới | Node Unit tròn có trạng thái: Đã học (Check), Đang học (Pulse), Khóa (Lock) |
| `memofit-web/src/features/roadmap/UnitPreviewModal.tsx` | Tạo mới | Modal xem trước chặng học: Số từ, bài đọc, nút Bắt đầu |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap
- **Tầng Trình Diễn**: Node Unit uốn lượn nhịp nhàng theo chu kỳ sin/cos, màu sắc dịu mắt, hover hiển thị tên bài học nhỏ gọn..
- **Tầng Logic & State**: RoadmapView nạp lộ trình từ /api/v1/client/paths/current, lưu vào roadmapStore..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-007 Trang Ban Do Lo Trinh Saga Map Roadmap

- Đặc tả kỹ thuật FEAT-UIWEB-007: endpoint `GET /api/v1/curriculum/roadmap`, `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/roadmap/SagaMapRoadmapView.tsx`, `memofit-web/src/features/roadmap/RoadmapPathSvg.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-007] [[features/uiweb/FEAT-UIWEB-007-trang-ban-do-lo-trinh-saga-map-roadmap-view/technical-spec|FEAT-UIWEB-007 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-007: 10 test case `TC-FEAT-UIWEB-007-01`…`TC-FEAT-UIWEB-007-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-007] [[features/uiweb/FEAT-UIWEB-007-trang-ban-do-lo-trinh-saga-map-roadmap-view/test-spec|FEAT-UIWEB-007 · test-spec]]).
- Lịch sử FEAT-UIWEB-007: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-007-trang-ban-do-lo-trinh-saga-map-roadmap-view/changelog|FEAT-UIWEB-007 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
