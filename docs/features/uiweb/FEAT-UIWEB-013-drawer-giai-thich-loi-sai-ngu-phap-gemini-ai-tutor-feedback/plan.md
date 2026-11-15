---
id: features-uiweb-feat-uiweb-013-drawer-giai-thich-loi-sai-ngu-phap-gemini-ai-tutor-feedback-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-013", "TASK-UIWEB-13", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "drawer", "giai", "thich", "loi", "sai", "ngu", "phap", "gemini", "tutor", "feedback"]
related_code: ["memofit-web/src/features/lesson/AiGrammarFeedbackDrawer.tsx", "memofit-web/src/features/lesson/GrammarDiffViewer.tsx", "memofit-web/src/features/lesson/AiTutorAvatar.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-013-drawer-giai-thich-loi-sai-ngu-phap-gemini-ai-tutor-feedback/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-013"
  - target: "[[features/uiweb/FEAT-UIWEB-013-drawer-giai-thich-loi-sai-ngu-phap-gemini-ai-tutor-feedback/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-013"
---

# Implementation Plan: [FEAT-UIWEB-013] - Drawer Giai Thich Loi Sai Ngu Phap Gemini AI Tutor Feedback

- **Mã tính năng**: `FEAT-UIWEB-013`
- **Task ID**: `TASK-UIWEB-13`
- **Mục tiêu tính năng**: Drawer Giai Thich Loi Sai Ngu Phap Gemini AI Tutor Feedback
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Drawer/Banner trượt lên khi học viên làm sai bài viết câu: Gemini AI đóng vai gia sư giải thích lỗi sai ngữ pháp bằng tiếng Việt, highlight từ sai.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
- **Frontend Pattern**: AI-UI Pattern (Drawer / Bottom Sheet), Diff Highlight Component, AnimatePresence SlideUp
- **Lý do lựa chọn & Cách áp dụng**: Cung cấp phản hồi ngữ pháp tức thì từ AI một cách nhẹ nhàng, không gây ức chế cho người học.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
Xây dựng giao diện thực tế hoàn chỉnh cho `Drawer Giai Thich Loi Sai Ngu Phap Gemini AI Tutor Feedback` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Khung drawer có màu nền xám tối/trắng ngà dịu mắt, nút 'Đã hiểu' to bản ở cuối..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
- Tương tác với State Management: AiGrammarFeedbackDrawer: isOpen, userSentence, correctSentence, explanationVi, onClose()..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/lesson/AiGrammarFeedbackDrawer.tsx` | Tạo mới | Drawer trượt lên từ đáy màn hình chứa giải thích của AI |
| `memofit-web/src/features/lesson/GrammarDiffViewer.tsx` | Tạo mới | So sánh câu học viên viết (gạch đỏ) và câu chuẩn (chữ xanh) |
| `memofit-web/src/features/lesson/AiTutorAvatar.tsx` | Tạo mới | Avatar gia sư AI với biểu cảm thân thiện |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini
- **Tầng Trình Diễn**: Khung drawer có màu nền xám tối/trắng ngà dịu mắt, nút 'Đã hiểu' to bản ở cuối..
- **Tầng Logic & State**: AiGrammarFeedbackDrawer: isOpen, userSentence, correctSentence, explanationVi, onClose()..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-013 Drawer Giai Thich Loi Sai Ngu Phap Gemini

- Đặc tả kỹ thuật FEAT-UIWEB-013: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/lesson/AiGrammarFeedbackDrawer.tsx`, `memofit-web/src/features/lesson/GrammarDiffViewer.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-013] [[features/uiweb/FEAT-UIWEB-013-drawer-giai-thich-loi-sai-ngu-phap-gemini-ai-tutor-feedback/technical-spec|FEAT-UIWEB-013 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-013: 10 test case `TC-FEAT-UIWEB-013-01`…`TC-FEAT-UIWEB-013-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-013] [[features/uiweb/FEAT-UIWEB-013-drawer-giai-thich-loi-sai-ngu-phap-gemini-ai-tutor-feedback/test-spec|FEAT-UIWEB-013 · test-spec]]).
- Lịch sử FEAT-UIWEB-013: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-013-drawer-giai-thich-loi-sai-ngu-phap-gemini-ai-tutor-feedback/changelog|FEAT-UIWEB-013 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
