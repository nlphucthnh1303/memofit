---
id: features-uiweb-feat-uiweb-008-khung-phien-hoc-unit-shell-layout-progress-stepper-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-008", "TASK-UIWEB-08", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "khung", "phien", "hoc", "unit", "shell", "layout", "progress", "stepper"]
related_code: ["memofit-web/src/features/lesson/UnitSessionShell.tsx", "memofit-web/src/features/lesson/SessionProgressBar.tsx", "memofit-web/src/features/lesson/ExitConfirmModal.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-008-khung-phien-hoc-unit-shell-layout-progress-stepper/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-008"
  - target: "[[features/uiweb/FEAT-UIWEB-008-khung-phien-hoc-unit-shell-layout-progress-stepper/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-008"
---

# Implementation Plan: [FEAT-UIWEB-008] - Khung Phien Hoc Unit Shell Layout Progress Stepper

- **Mã tính năng**: `FEAT-UIWEB-008`
- **Task ID**: `TASK-UIWEB-08`
- **Mục tiêu tính năng**: Khung Phien Hoc Unit Shell Layout Progress Stepper
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Khung bài học bao bọc 3 bước: Thanh tiến độ trên đỉnh (0-100%), Stepper 3 bước tối giản, nút Thoát (X) có cảnh báo lưu dở dang.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
- **Frontend Pattern**: Session Shell Layout Pattern, Confirm Dialog Compound Pattern, Progress Bar Spring
- **Lý do lựa chọn & Cách áp dụng**: Giữ học viên tập trung cao độ, không bị phân tâm bởi các thành phần xung quanh, chuyển bước mượt mà.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
Xây dựng giao diện thực tế hoàn chỉnh cho `Khung Phien Hoc Unit Shell Layout Progress Stepper` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Không hiển thị Sidebar hay Header toàn cục khi đang trong phiên học để đảm bảo tập trung tối đa..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
- Tương tác với State Management: UnitSessionShell: step (1|2|3), progress (0-100), onExit()..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/UnitSessionShell.tsx` | Tạo mới | Khung màn hình học toàn màn hình (Full-screen focus mode) |
| `memofit-web/src/features/lesson/SessionProgressBar.tsx` | Tạo mới | Thanh tiến độ chạy mượt với spring transition |
| `memofit-web/src/features/lesson/ExitConfirmModal.tsx` | Tạo mới | Cảnh báo khi học viên bấm nút X thoát bài học dở dang |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper
- **Tầng Trình Diễn**: Không hiển thị Sidebar hay Header toàn cục khi đang trong phiên học để đảm bảo tập trung tối đa..
- **Tầng Logic & State**: UnitSessionShell: step (1|2|3), progress (0-100), onExit()..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-008 Khung Phien Hoc Unit Shell Layout Progress Stepper

- Đặc tả kỹ thuật FEAT-UIWEB-008: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/lesson/UnitSessionShell.tsx`, `memofit-web/src/features/lesson/SessionProgressBar.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-008] [[features/uiweb/FEAT-UIWEB-008-khung-phien-hoc-unit-shell-layout-progress-stepper/technical-spec|FEAT-UIWEB-008 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-008: 10 test case `TC-FEAT-UIWEB-008-01`…`TC-FEAT-UIWEB-008-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-008] [[features/uiweb/FEAT-UIWEB-008-khung-phien-hoc-unit-shell-layout-progress-stepper/test-spec|FEAT-UIWEB-008 · test-spec]]).
- Lịch sử FEAT-UIWEB-008: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-008-khung-phien-hoc-unit-shell-layout-progress-stepper/changelog|FEAT-UIWEB-008 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
