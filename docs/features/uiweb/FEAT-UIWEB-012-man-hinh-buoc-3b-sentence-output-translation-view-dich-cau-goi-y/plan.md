---
id: features-uiweb-feat-uiweb-012-man-hinh-buoc-3b-sentence-output-translation-view-dich-cau-goi-y-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-012", "TASK-UIWEB-12", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "man", "hinh", "buoc", "sentence", "output", "translation", "view", "dich", "cau", "goi"]
related_code: ["memofit-web/src/features/writing/SentenceTranslationView.tsx", "memofit-web/src/features/writing/RequiredKeywordBadges.tsx", "memofit-web/src/features/writing/AutoResizeTextarea.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-012-man-hinh-buoc-3b-sentence-output-translation-view-dich-cau-goi-y/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-012"
  - target: "[[features/uiweb/FEAT-UIWEB-012-man-hinh-buoc-3b-sentence-output-translation-view-dich-cau-goi-y/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-012"
---

# Implementation Plan: [FEAT-UIWEB-012] - Man hinh Buoc 3B Sentence Output Translation View Dich Cau Goi Y

- **Mã tính năng**: `FEAT-UIWEB-012`
- **Task ID**: `TASK-UIWEB-12`
- **Mục tiêu tính năng**: Man hinh Buoc 3B Sentence Output Translation View Dich Cau Goi Y
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Luyện viết câu hoàn chỉnh (Output Reflex): dịch câu tiếng Việt sang tiếng Anh, yêu cầu dùng các từ khóa bắt buộc, ô nhập văn bản có tự động resize.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
- **Frontend Pattern**: Controlled Textarea Pattern, Token Presence Matcher, Keyboard Enter Submission
- **Lý do lựa chọn & Cách áp dụng**: Rèn luyện phản xạ viết chủ động, hiển thị trạng thái đã dùng các từ khóa bắt buộc ngay thời gian thực.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Buoc 3B Sentence Output Translation View Dich Cau Goi Y` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Không có helperText thừa. Phím Enter để nộp bài, Shift+Enter xuống dòng..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
- Tương tác với State Management: vietnamesePrompt, requiredKeywords[], userText, onSubmit()..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/writing/SentenceTranslationView.tsx` | Tạo mới | Giao diện bài tập dịch câu có gợi ý |
| `memofit-web/src/features/writing/RequiredKeywordBadges.tsx` | Tạo mới | Hàng badge từ khóa bắt buộc: đổi màu xanh khi người dùng đã gõ từ đó |
| `memofit-web/src/features/writing/AutoResizeTextarea.tsx` | Tạo mới | Ô gõ câu tự động co giãn theo số dòng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View
- **Tầng Trình Diễn**: Không có helperText thừa. Phím Enter để nộp bài, Shift+Enter xuống dòng..
- **Tầng Logic & State**: vietnamesePrompt, requiredKeywords[], userText, onSubmit()..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-012 Man hinh Buoc 3B Sentence Output Translation View

- Đặc tả kỹ thuật FEAT-UIWEB-012: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/writing/SentenceTranslationView.tsx`, `memofit-web/src/features/writing/RequiredKeywordBadges.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-012] [[features/uiweb/FEAT-UIWEB-012-man-hinh-buoc-3b-sentence-output-translation-view-dich-cau-goi-y/technical-spec|FEAT-UIWEB-012 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-012: 10 test case `TC-FEAT-UIWEB-012-01`…`TC-FEAT-UIWEB-012-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-012] [[features/uiweb/FEAT-UIWEB-012-man-hinh-buoc-3b-sentence-output-translation-view-dich-cau-goi-y/test-spec|FEAT-UIWEB-012 · test-spec]]).
- Lịch sử FEAT-UIWEB-012: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-012-man-hinh-buoc-3b-sentence-output-translation-view-dich-cau-goi-y/changelog|FEAT-UIWEB-012 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
