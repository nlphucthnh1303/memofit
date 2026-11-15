---
id: features-uiweb-feat-uiweb-011-man-hinh-buoc-3a-word-scramble-view-sap-xep-tu-framer-motion-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-011", "TASK-UIWEB-11", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "man", "hinh", "buoc", "word", "scramble", "view", "sap", "xep", "framer", "motion"]
related_code: ["memofit-web/src/features/lesson/WordScrambleView.tsx", "memofit-web/src/features/lesson/AnswerSlotTray.tsx", "memofit-web/src/features/lesson/ScrambleWordChip.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-011-man-hinh-buoc-3a-word-scramble-view-sap-xep-tu-framer-motion/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-011"
  - target: "[[features/uiweb/FEAT-UIWEB-011-man-hinh-buoc-3a-word-scramble-view-sap-xep-tu-framer-motion/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-011"
---

# Implementation Plan: [FEAT-UIWEB-011] - Man hinh Buoc 3A Word Scramble View Sap Xep Tu Framer Motion

- **Mã tính năng**: `FEAT-UIWEB-011`
- **Task ID**: `TASK-UIWEB-11`
- **Mục tiêu tính năng**: Man hinh Buoc 3A Word Scramble View Sap Xep Tu Framer Motion
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bước 3A của Unit: Ghép câu hoàn chỉnh bằng cách click hoặc kéo thả các token từ vựng vào khay trả lời, hiệu ứng spring physics của Framer Motion.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
- **Frontend Pattern**: Drag-to-Reorder Pattern, Token Bank Pattern, Spring Physics Motion
- **Lý do lựa chọn & Cách áp dụng**: Tạo cảm giác lắp ráp câu sinh động, hỗ trợ cả click để chọn và kéo thả cảm ứng trên điện thoại.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Buoc 3A Word Scramble View Sap Xep Tu Framer Motion` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Chip từ vựng có độ bo góc 8px, viền sáng nhẹ, khi chọn từ sẽ bay mượt mà vào khay..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
- Tương tác với State Management: Scramble state: availableWords[], selectedWords[], originalSentence..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/WordScrambleView.tsx` | Tạo mới | Màn hình bài tập sắp xếp từ ghép câu |
| `memofit-web/src/features/lesson/AnswerSlotTray.tsx` | Tạo mới | Khay chứa các từ đã chọn để tạo thành câu hoàn chỉnh |
| `memofit-web/src/features/lesson/ScrambleWordChip.tsx` | Tạo mới | Chip từ vựng có hiệu ứng bay vào khay khi click |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap
- **Tầng Trình Diễn**: Chip từ vựng có độ bo góc 8px, viền sáng nhẹ, khi chọn từ sẽ bay mượt mà vào khay..
- **Tầng Logic & State**: Scramble state: availableWords[], selectedWords[], originalSentence..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-011 Man hinh Buoc 3A Word Scramble View Sap

- Đặc tả kỹ thuật FEAT-UIWEB-011: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/lesson/WordScrambleView.tsx`, `memofit-web/src/features/lesson/AnswerSlotTray.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-011] [[features/uiweb/FEAT-UIWEB-011-man-hinh-buoc-3a-word-scramble-view-sap-xep-tu-framer-motion/technical-spec|FEAT-UIWEB-011 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-011: 10 test case `TC-FEAT-UIWEB-011-01`…`TC-FEAT-UIWEB-011-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-011] [[features/uiweb/FEAT-UIWEB-011-man-hinh-buoc-3a-word-scramble-view-sap-xep-tu-framer-motion/test-spec|FEAT-UIWEB-011 · test-spec]]).
- Lịch sử FEAT-UIWEB-011: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-011-man-hinh-buoc-3a-word-scramble-view-sap-xep-tu-framer-motion/changelog|FEAT-UIWEB-011 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
