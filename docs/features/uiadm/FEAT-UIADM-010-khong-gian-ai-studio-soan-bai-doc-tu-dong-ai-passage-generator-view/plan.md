---
id: features-uiadm-feat-uiadm-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-010", "TASK-UIADM-10", "memofit-admin", "system_configurations", "/api/v1/admin/ai/generate-passage", "/api/v1/ai/generate-passage", "/api/v1/dashboard/admin-summary", "khong", "gian", "studio", "soan", "bai", "doc", "dong", "passage", "generator", "view"]
related_code: ["memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.ts", "memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.html", "memofit-admin/src/app/services/ai.service.ts"]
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

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-06, BR-ADM-07, BR-ADM-08, BR-LIM-02, BR-LIM-03, BR-ADM-13
> - Chênh lệch với đặc tả: sinh bài đọc từ chủ đề và danh sách từ gõ tay, không dùng đề gốc đã kiểm chứng làm khuôn (BR-LIM-02, BR-ADM-06); bài AI lưu thẳng vào kho, không qua Bản nháp và kiểm duyệt (BR-ADM-07/08); gắn cấp CEFR thay vì dải điểm TOEIC (OQ-05); lượt gọi AI của admin không được đếm (BR-ADM-13)
> - Sai lệch với code: màn thật là `components/ai-studio/reading-studio/reading-studio.ts|html`, API `POST /api/ai/generate-passage` (STAFF_CONTENT, memofit-api/src/routes/ai.route.js:9), không có `/api/v1/admin/ai/generate-passage`; không chọn từ trong kho (ô text tự do); bản xem trước chỉ đọc, không biên tập; nút lưu ghi vào "Kho Bài Đọc" qua `POST /api/curriculum/reading-passages`, không gắn vào Unit (reading-studio.ts:66-87); cấp độ đã chọn bị mất vì API trả `{title, content, highlighted_words}` (memofit-api/src/services/ai.service.js:111-116) nên `level` rỗng (reading-studio.ts:75) và luôn lưu B1 (memofit-api/src/validators/admin.validators.js:58); bảng `reading_passages` không có trạng thái hay cờ AI (schema.prisma:270-281)
> - Điểm chờ chốt: OQ-05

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
- Tương tác với State Management: `POST /api/ai/generate-passage` (body: topic, targetBand, targetWords[]) rồi `POST /api/curriculum/reading-passages` (title, content).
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
| `memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.ts` | Hiện có | Form chủ đề, cấp CEFR, từ mục tiêu; gọi sinh bài đọc; lưu vào Kho Bài Đọc |
| `memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.html` | Hiện có | 2 cột: cấu hình bên trái, bản xem trước chỉ đọc bên phải |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu
- **Tầng Trình Diễn**: Hiển thị hiệu ứng loading AI sinh động, nút 'Lưu Vào Chặng Học' nổi bật..
- **Tầng Logic & State**: `POST /api/ai/generate-passage` (body: topic, targetBand, targetWords[]) rồi `POST /api/curriculum/reading-passages` (title, content).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-010 Khong Gian AI Studio Soan Bai Doc Tu

- Đặc tả kỹ thuật FEAT-UIADM-010: endpoint `POST /api/ai/generate-passage`, `POST /api/curriculum/reading-passages`; bảng `reading_passages`; file chính `memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.ts`, `memofit-admin/src/app/components/ai-studio/reading-studio/reading-studio.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-010] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/technical-spec|FEAT-UIADM-010 · technical-spec]]).
- Kiểm thử FEAT-UIADM-010: 10 test case `TC-FEAT-UIADM-010-01`…`TC-FEAT-UIADM-010-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-010] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/test-spec|FEAT-UIADM-010 · test-spec]]).
- Lịch sử FEAT-UIADM-010: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-010-khong-gian-ai-studio-soan-bai-doc-tu-dong-ai-passage-generator-view/changelog|FEAT-UIADM-010 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
