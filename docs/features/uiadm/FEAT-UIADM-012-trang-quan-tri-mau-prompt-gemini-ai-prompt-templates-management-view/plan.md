---
id: features-uiadm-feat-uiadm-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-012", "TASK-UIADM-12", "memofit-admin", "ai_prompt_templates", "system_configurations", "/api/v1/admin/ai/prompts", "/api/v1/admin/ai/prompts/:id..", "/api/v1/ai/prompt-templates", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "mau", "prompt", "gemini", "templates", "management", "view"]
related_code: ["memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.ts", "memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.html", "memofit-admin/src/app/services/ai.service.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-012"
  - target: "[[features/uiadm/FEAT-UIADM-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-012"
---

# Implementation Plan: [FEAT-UIADM-012] - Trang Quan Tri Mau Prompt Gemini AI Prompt Templates Management View

- **Mã tính năng**: `FEAT-UIADM-012`
- **Task ID**: `TASK-UIADM-12`
- **Mục tiêu tính năng**: Trang Quan Tri Mau Prompt Gemini AI Prompt Templates Management View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-03, BR-ADM-07
> - Chênh lệch với đặc tả: đặc tả không có chức năng quản trị mẫu prompt; mục này chưa có trong danh sách OQ-19
> - Sai lệch với code: màn thật là `components/ai-studio/prompt-templates/prompt-templates.ts|html`; API `GET /api/ai/prompt-templates` (STAFF_CONTENT) và `PUT /api/ai/prompt-templates` lưu cả mảng (STAFF_ADMIN) (memofit-api/src/routes/ai.route.js:12-13), không có `/api/v1/admin/ai/prompts/:id`; dữ liệu lưu trong `system_configurations` khóa `AI_PROMPT_TEMPLATES` (memofit-api/src/controllers/ai.controller.js:85-126), không dùng bảng `ai_prompt_templates`; code sinh nội dung không đọc cấu hình này (prompt viết cứng trong memofit-api/src/services/ai.service.js:35-220, model lấy từ `GEMINI_MODEL_NAME`) nên sửa prompt, temperature, model không có tác dụng; MODERATOR mở được màn nhưng lưu bị 403 và lỗi không hiển thị (prompt-templates.ts:56-58)
> - Điểm chờ chốt: OQ-19, OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản trị các mẫu Prompt gửi cho Gemini (bảng ai_prompt_templates): xem danh sách, chỉnh sửa nội dung prompt template, tinh chỉnh chỉ số Temperature (0.0 - 1.0).

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
- **Frontend Pattern**: Master-Detail Editor, Slider Control (Temperature), Syntax Highlight Textarea
- **Lý do lựa chọn & Cách áp dụng**: Cho phép đội ngũ vận hành tinh chỉnh chất lượng sinh bài học của AI mà không phải sửa code.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Mau Prompt Gemini AI Prompt Templates Management View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Thanh trượt Temperature có số hiển thị trực quan (ví dụ: 0.7 - Cân bằng)..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
- Tương tác với State Management: `GET /api/ai/prompt-templates`, `PUT /api/ai/prompt-templates` (body `{ templates }`).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.ts` | Hiện có | Tải và lưu cả danh sách mẫu prompt |
| `memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.html` | Hiện có | Chọn model, thanh trượt temperature, system instructions |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt
- **Tầng Trình Diễn**: Thanh trượt Temperature có số hiển thị trực quan (ví dụ: 0.7 - Cân bằng)..
- **Tầng Logic & State**: `GET /api/ai/prompt-templates`, `PUT /api/ai/prompt-templates` (body `{ templates }`).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-012 Trang Quan Tri Mau Prompt Gemini AI Prompt

- Đặc tả kỹ thuật FEAT-UIADM-012: endpoint `GET /api/ai/prompt-templates`, `PUT /api/ai/prompt-templates`; bảng `system_configurations` (khóa `AI_PROMPT_TEMPLATES`); file chính `memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.ts`, `memofit-admin/src/app/components/ai-studio/prompt-templates/prompt-templates.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-012] [[features/uiadm/FEAT-UIADM-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view/technical-spec|FEAT-UIADM-012 · technical-spec]]).
- Kiểm thử FEAT-UIADM-012: 10 test case `TC-FEAT-UIADM-012-01`…`TC-FEAT-UIADM-012-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-012] [[features/uiadm/FEAT-UIADM-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view/test-spec|FEAT-UIADM-012 · test-spec]]).
- Lịch sử FEAT-UIADM-012: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-012-trang-quan-tri-mau-prompt-gemini-ai-prompt-templates-management-view/changelog|FEAT-UIADM-012 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
