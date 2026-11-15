---
id: features-uiweb-feat-uiweb-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-010", "TASK-UIWEB-10", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "man", "hinh", "buoc", "interactive", "reading", "view", "popover", "tra"]
related_code: ["memofit-web/src/features/lesson/InteractiveReadingView.tsx", "memofit-web/src/features/lesson/PassageTokenizer.tsx", "memofit-web/src/features/lesson/QuickVocabPopover.tsx", "memofit-web/src/features/lesson/ComprehensionQuestion.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-010"
  - target: "[[features/uiweb/FEAT-UIWEB-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-010"
---

# Implementation Plan: [FEAT-UIWEB-010] - Man hinh Buoc 2 Interactive Reading View Popover Tra Tu

- **Mã tính năng**: `FEAT-UIWEB-010`
- **Task ID**: `TASK-UIWEB-10`
- **Mục tiêu tính năng**: Man hinh Buoc 2 Interactive Reading View Popover Tra Tu
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bước 2 của Unit: Đọc hiểu đoạn văn B1 ngắn, click vào bất kỳ từ nào để mở Popover tra nghĩa tiếng Việt và phát âm; câu hỏi trắc nghiệm bên dưới.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
- **Frontend Pattern**: Tokenizer Passage Pattern, Popover Compound Component, Radio Question Choice
- **Lý do lựa chọn & Cách áp dụng**: Phân tách đoạn văn thành các token từ có thể click, tính toán vị trí popover để không bị tràn màn hình.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Buoc 2 Interactive Reading View Popover Tra Tu` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Đoạn văn có font size 18px thoáng đãng, từ vựng trọng tâm có gạch chân nét đứt mờ tinh tế..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
- Tương tác với State Management: Reading passage text, target words IDs, comprehension question object..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/InteractiveReadingView.tsx` | Tạo mới | Màn hình đọc hiểu tương tác |
| `memofit-web/src/features/lesson/PassageTokenizer.tsx` | Tạo mới | Render đoạn văn thành các thẻ span từ vựng có thể click |
| `memofit-web/src/features/lesson/QuickVocabPopover.tsx` | Tạo mới | Popover tra nghĩa nhỏ gọn tại vị trí con trỏ |
| `memofit-web/src/features/lesson/ComprehensionQuestion.tsx` | Tạo mới | Câu hỏi trắc nghiệm kiểm tra độ hiểu bài đọc |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover
- **Tầng Trình Diễn**: Đoạn văn có font size 18px thoáng đãng, từ vựng trọng tâm có gạch chân nét đứt mờ tinh tế..
- **Tầng Logic & State**: Reading passage text, target words IDs, comprehension question object..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-010 Man hinh Buoc 2 Interactive Reading View Popover

- Đặc tả kỹ thuật FEAT-UIWEB-010: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/lesson/InteractiveReadingView.tsx`, `memofit-web/src/features/lesson/PassageTokenizer.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-010] [[features/uiweb/FEAT-UIWEB-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu/technical-spec|FEAT-UIWEB-010 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-010: 10 test case `TC-FEAT-UIWEB-010-01`…`TC-FEAT-UIWEB-010-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-010] [[features/uiweb/FEAT-UIWEB-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu/test-spec|FEAT-UIWEB-010 · test-spec]]).
- Lịch sử FEAT-UIWEB-010: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-010-man-hinh-buoc-2-interactive-reading-view-popover-tra-tu/changelog|FEAT-UIWEB-010 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
