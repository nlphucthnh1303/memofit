---
id: features-uiadm-feat-uiadm-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-016", "TASK-UIADM-16", "memofit-admin", "system_configurations", "/api/v1/admin/exams", "/api/v1/admin/exams/:id..", "/api/v1/exams", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "thi", "placement", "test", "exam", "management", "view"]
related_code: ["memofit-admin/src/app/components/exams/exam-list/exam-list.ts", "memofit-admin/src/app/components/exams/exam-list/exam-list.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-016"
  - target: "[[features/uiadm/FEAT-UIADM-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-016"
---

# Implementation Plan: [FEAT-UIADM-016] - Trang Quan Tri De Thi Placement Test va Ky Thi Exam Management View

- **Mã tính năng**: `FEAT-UIADM-016`
- **Task ID**: `TASK-UIADM-16`
- **Mục tiêu tính năng**: Trang Quan Tri De Thi Placement Test va Ky Thi Exam Management View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02 (đặc tả không có BR nào cho Thi thử / Kiểm tra xếp lớp)
> - Chênh lệch với đặc tả: Thi thử / xếp lớp không có trong đặc tả; đề tạo ở màn này đang cấp cho tab exam của web (`memofit-web/src/services/examService.ts:47`).
> - Sai lệch với code: file thật `memofit-admin/src/app/components/exams/exam-list/exam-list.ts` (route `/dashboard/exams/list`, `memofit-admin/src/app/app.routes.ts:55`); API thật `GET/POST /api/exams`, `PUT/DELETE /api/exams/:id`, ghi cần `STAFF_CONTENT` (`memofit-api/src/routes/exams.route.js:25-32`), không có `/api/v1/admin/exams`; bảng hiển thị ID, Tên, Thời gian, Số câu, Mô tả (`exam-list.html:27-32`), không có cột Trạng thái; bảng `exams` không có cột trạng thái hay loại đề (`memofit-api/prisma/schema.prisma:434-446`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: CMS Đề thi đánh giá: Danh sách đề thi kiểm tra đầu vào (Placement Test), bài thi cuối cấp; Nút 'Tạo Đề Thi Mới' trên Header điều hướng.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
- **Frontend Pattern**: Exam Management Table, Filter Toolbar, Header Action
- **Lý do lựa chọn & Cách áp dụng**: Quản lý tập trung các bộ đề thi đánh giá năng lực của toàn hệ thống.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri De Thi Placement Test va Ky Thi Exam Management View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Nút Tạo Đề Thi trên Header. Bảng hiển thị: Tiêu đề, Thời gian thi (phút), Số câu hỏi, Trạng thái..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
- Tương tác với State Management: `GET /api/exams`, `POST /api/exams`, `PUT /api/exams/:id`, `DELETE /api/exams/:id` (xóa mềm).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/exams/exam-list/exam-list.ts` | Đã có | Bảng danh sách các đề thi đánh giá |
| `memofit-admin/src/app/components/exams/exam-list/exam-list.html` | Đã có | Template bảng đề thi tuân thủ Header Action |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va
- **Tầng Trình Diễn**: Nút Tạo Đề Thi trên Header. Bảng hiển thị: Tiêu đề, Thời gian thi (phút), Số câu hỏi, Trạng thái..
- **Tầng Logic & State**: `GET /api/exams`, `POST /api/exams`, `PUT /api/exams/:id`, `DELETE /api/exams/:id` (xóa mềm).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-016 Trang Quan Tri De Thi Placement Test va

- Đặc tả kỹ thuật FEAT-UIADM-016: endpoint `GET /api/exams`, `POST /api/exams`, `PUT /api/exams/:id`, `DELETE /api/exams/:id` (xóa mềm); bảng `exams`, `exam_questions`; file chính `memofit-admin/src/app/components/exams/exam-list/exam-list.ts`, `memofit-admin/src/app/components/exams/exam-list/exam-list.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-016] [[features/uiadm/FEAT-UIADM-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view/technical-spec|FEAT-UIADM-016 · technical-spec]]).
- Kiểm thử FEAT-UIADM-016: 10 test case `TC-FEAT-UIADM-016-01`…`TC-FEAT-UIADM-016-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-016] [[features/uiadm/FEAT-UIADM-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view/test-spec|FEAT-UIADM-016 · test-spec]]).
- Lịch sử FEAT-UIADM-016: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-016-trang-quan-tri-de-thi-placement-test-va-ky-thi-exam-management-view/changelog|FEAT-UIADM-016 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
