---
id: features-uiadm-feat-uiadm-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-011", "TASK-UIADM-11", "memofit-admin", "questions", "system_configurations", "/api/v1/admin/ai/generate-questions", "/api/v1/ai/generate-questions", "/api/v1/dashboard/admin-summary", "khong", "gian", "studio", "sinh", "cau", "hoi", "trac", "nghiem", "question", "generator", "view"]
related_code: ["memofit-admin/src/app/components/ai-studio/question-generator-studio.component.ts", "memofit-admin/src/app/components/ai-studio/question-generator-studio.component.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-011"
  - target: "[[features/uiadm/FEAT-UIADM-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-011"
---

# Implementation Plan: [FEAT-UIADM-011] - Khong Gian AI Studio Sinh Cau Hoi Trac Nghiem AI Question Generator View

- **Mã tính năng**: `FEAT-UIADM-011`
- **Task ID**: `TASK-UIADM-11`
- **Mục tiêu tính năng**: Khong Gian AI Studio Sinh Cau Hoi Trac Nghiem AI Question Generator View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: AI Studio sinh câu hỏi: Chọn từ vựng -> Gemini tự động sinh câu hỏi Cloze Test / Trắc nghiệm có 1 đáp án đúng và 3 đáp án bẫy logic; biên tập viên xem trước và lưu.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
- **Frontend Pattern**: AI-UI Pattern, Question Preview Card, Form Array Controls
- **Lý do lựa chọn & Cách áp dụng**: Tự động hóa việc tạo ngân hàng câu hỏi, tiết kiệm thời gian cho giáo viên biên soạn.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
Xây dựng giao diện thực tế hoàn chỉnh cho `Khong Gian AI Studio Sinh Cau Hoi Trac Nghiem AI Question Generator View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Đáp án đúng được đánh dấu tích xanh, 3 đáp án bẫy có thể chỉnh sửa trực tiếp trên ô input..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
- Tương tác với State Management: POST /api/v1/admin/ai/generate-questions (body: vocabulary_id, mode)..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/ai-studio/question-generator-studio.component.ts` | Tạo mới | Component sinh câu hỏi trắc nghiệm tự động |
| `memofit-admin/src/app/components/ai-studio/question-generator-studio.component.html` | Tạo mới | Card hiển thị câu hỏi AI sinh kèm các đáp án bẫy |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac
- **Tầng Trình Diễn**: Đáp án đúng được đánh dấu tích xanh, 3 đáp án bẫy có thể chỉnh sửa trực tiếp trên ô input..
- **Tầng Logic & State**: POST /api/v1/admin/ai/generate-questions (body: vocabulary_id, mode)..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-011 Khong Gian AI Studio Sinh Cau Hoi Trac

- Đặc tả kỹ thuật FEAT-UIADM-011: endpoint `POST /api/v1/admin/ai/generate-questions`, `POST /api/v1/ai/generate-questions`; bảng `questions`, `system_configurations`; file chính `memofit-admin/src/app/components/ai-studio/question-generator-studio.component.ts`, `memofit-admin/src/app/components/ai-studio/question-generator-studio.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-011] [[features/uiadm/FEAT-UIADM-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view/technical-spec|FEAT-UIADM-011 · technical-spec]]).
- Kiểm thử FEAT-UIADM-011: 10 test case `TC-FEAT-UIADM-011-01`…`TC-FEAT-UIADM-011-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-011] [[features/uiadm/FEAT-UIADM-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view/test-spec|FEAT-UIADM-011 · test-spec]]).
- Lịch sử FEAT-UIADM-011: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-011-khong-gian-ai-studio-sinh-cau-hoi-trac-nghiem-ai-question-generator-view/changelog|FEAT-UIADM-011 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
