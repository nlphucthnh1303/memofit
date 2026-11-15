---
id: features-uiadm-feat-uiadm-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-010", "TASK-UIADM-10", "memofit-admin", "system_configurations", "/api/v1/admin/ai/generate-passage", "/api/v1/ai/generate-passage", "/api/v1/dashboard/admin-summary", "khong", "gian", "studio", "soan", "bai", "doc", "dong", "passage", "generator", "view"]
related_code: ["memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.ts", "memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-010"
  - target: "[[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-010"
---

# Implementation Plan: [FEAT-UIADM-010] - Khong Gian AI Studio Soan Bai Doc Tu Dong AI Passage Generator View

- **Mã tính năng**: `FEAT-UIADM-010`
- **Task ID**: `TASK-UIADM-10`
- **Mục tiêu tính năng**: Khong Gian AI Studio Soan Bai Doc Tu Dong AI Passage Generator View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: AI Studio soạn bài đọc: Tích chọn 5-10 từ vựng từ kho, chọn chủ đề, bấm 'Sinh Bài Đọc B1'; khung Editor nhận kết quả từ Gemini AI, cho phép biên tập lại và lưu vào Unit.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- **Frontend Pattern**: AI-UI Pattern (Streaming / Loading State), Split Screen Studio, Rich Text Preview
- **Lý do lựa chọn & Cách áp dụng**: Giao diện làm việc 2 cột: Cột trái chọn từ vựng & tham số, Cột phải hiển thị bài đọc AI sinh và editor.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
Xây dựng giao diện thực tế hoàn chỉnh cho `Khong Gian AI Studio Soan Bai Doc Tu Dong AI Passage Generator View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Hiển thị hiệu ứng loading AI sinh động, nút 'Lưu Vào Chặng Học' nổi bật..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- Tương tác với State Management: POST /api/v1/admin/ai/generate-passage (body: words[], topic, level)..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.ts` | Tạo mới | Không gian AI Studio soạn bài đọc |
| `memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.html` | Tạo mới | Giao diện 2 cột: Cấu hình AI bên trái, Editor bài đọc bên phải |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- **Tầng Trình Diễn**: Hiển thị hiệu ứng loading AI sinh động, nút 'Lưu Vào Chặng Học' nổi bật..
- **Tầng Logic & State**: POST /api/v1/admin/ai/generate-passage (body: words[], topic, level)..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu

- Đặc tả kỹ thuật FEAT-UIADM-010: endpoint `POST /api/v1/admin/ai/generate-passage`, `POST /api/v1/ai/generate-passage`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.ts`, `memofit-admin/src/app/components/ai-studio/passage-generator-studio.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-010] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/technical-spec|FEAT-UIADM-010 · technical-spec]]).
- Kiểm thử FEAT-UIADM-010: 10 test case `TC-FEAT-UIADM-010-01`…`TC-FEAT-UIADM-010-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-010] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/test-spec|FEAT-UIADM-010 · test-spec]]).
- Lịch sử FEAT-UIADM-010: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/changelog|FEAT-UIADM-010 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
