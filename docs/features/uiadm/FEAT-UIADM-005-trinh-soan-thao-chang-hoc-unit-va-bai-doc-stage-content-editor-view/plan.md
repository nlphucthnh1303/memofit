---
id: features-uiadm-feat-uiadm-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-005", "TASK-UIADM-05", "memofit-admin", "reading_passages", "system_configurations", "/api/v1/admin/stages/:id/passages", "/api/v1/admin/stages/:id/vocabularies..", "/api/v1/curriculum/units/:id/content", "/api/v1/dashboard/admin-summary", "trinh", "soan", "thao", "chang", "hoc", "unit", "bai", "doc", "stage", "content", "editor"]
related_code: ["memofit-admin/src/app/components/curriculum/stages/stages.ts", "memofit-admin/src/app/components/curriculum/stages/stages.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-005"
  - target: "[[features/uiadm/FEAT-UIADM-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-005"
---

# Implementation Plan: [FEAT-UIADM-005] - Trinh Soan Thao Chang Hoc Unit va Bai Doc Stage Content Editor View

- **Mã tính năng**: `FEAT-UIADM-005`
- **Task ID**: `TASK-UIADM-05`
- **Mục tiêu tính năng**: Trinh Soan Thao Chang Hoc Unit va Bai Doc Stage Content Editor View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02, BR-ADM-02
> - Chênh lệch với đặc tả: Khung lộ trình CEFR và ải học không có trong đặc tả; admin đã gắn nhãn Legacy (memofit-admin/src/app/components/sidebar/sidebar.ts:124-125); web học viên không còn gọi API `/curriculum` (memofit-web/src/services/curriculumService.ts không được import ở đâu); nhãn cấp độ CEFR A1–C2 lệch thang điểm TOEIC (OQ-05)
> - Sai lệch với code: không có trình soạn nhiều tab, dialog chọn từ vựng, tải audio hay gán câu hỏi; chỉ có modal "Trình biên soạn bài đọc ngữ cảnh" trong `components/curriculum/stages/stages.html:141-182` (tiêu đề, cấp CEFR, URL audio dạng text, nội dung; stages.ts:42-47) gọi `POST /api/curriculum/reading-passages` (memofit-api/src/routes/curriculum.route.js:33); không có `stage-content-editor.component.ts`, `vocab-picker-dialog.component.ts`, `/api/v1/admin/stages/:id/passages`, `/stages/:id/vocabularies`; vai trò `LEARNER / USER` sai
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Trình biên tập toàn diện cho Unit: Gán bộ từ vựng, Soạn thảo đoạn văn đọc hiểu B1, Tải lên file âm thanh phát âm bài đọc, gán câu hỏi trắc nghiệm.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
- **Frontend Pattern**: Multi-Tab Content Editor, Vocab Selector Dialog, Audio Upload Player
- **Lý do lựa chọn & Cách áp dụng**: Cung cấp không gian làm việc tập trung để xây dựng trọn gói một Unit học hoàn chỉnh.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
Xây dựng giao diện thực tế hoàn chỉnh cho `Trinh Soan Thao Chang Hoc Unit va Bai Doc Stage Content Editor View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Tab điều hướng mượt mà, nút 'Lưu Thay Đổi' cố định ở góc trên bên phải trang..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
- Tương tác với State Management: `GET/POST /api/curriculum/reading-passages`, gắn bài đọc vào ải qua `PUT /api/curriculum/stages/:id` (`passage_id`).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/curriculum/stages/stages.ts` | Hiện có | `passageForm`, `savePassage`, gắn `passage_id` vào ải |
| `memofit-admin/src/app/components/curriculum/stages/stages.html` | Hiện có | Modal biên soạn bài đọc (dòng 141-182) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai
- **Tầng Trình Diễn**: Tab điều hướng mượt mà, nút 'Lưu Thay Đổi' cố định ở góc trên bên phải trang..
- **Tầng Logic & State**: `GET/POST /api/curriculum/reading-passages`, gắn bài đọc vào ải qua `PUT /api/curriculum/stages/:id` (`passage_id`).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-005 Trinh Soan Thao Chang Hoc Unit va Bai

- Đặc tả kỹ thuật FEAT-UIADM-005: endpoint `GET/POST /api/curriculum/reading-passages`, `PUT /api/curriculum/reading-passages/:id`; bảng `reading_passages`, `path_stages`; file chính `memofit-admin/src/app/components/curriculum/stages/stages.ts`, `memofit-admin/src/app/components/curriculum/stages/stages.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-005] [[features/uiadm/FEAT-UIADM-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view/technical-spec|FEAT-UIADM-005 · technical-spec]]).
- Kiểm thử FEAT-UIADM-005: 10 test case `TC-FEAT-UIADM-005-01`…`TC-FEAT-UIADM-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-005] [[features/uiadm/FEAT-UIADM-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view/test-spec|FEAT-UIADM-005 · test-spec]]).
- Lịch sử FEAT-UIADM-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-005-trinh-soan-thao-chang-hoc-unit-va-bai-doc-stage-content-editor-view/changelog|FEAT-UIADM-005 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
