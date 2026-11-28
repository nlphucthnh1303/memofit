---
id: features-uiadm-feat-uiadm-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-017", "TASK-UIADM-17", "memofit-admin", "questions", "system_configurations", "/api/v1/admin/exams", "/api/v1/admin/exams/:id/questions..", "/api/v1/exams", "/api/v1/dashboard/admin-summary", "trinh", "dung", "thi", "chon", "cau", "hoi", "exam", "builder", "stepper", "view"]
related_code: ["memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts", "memofit-admin/src/app/components/exams/exam-detail/exam-detail.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-017"
  - target: "[[features/uiadm/FEAT-UIADM-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-017"
---

# Implementation Plan: [FEAT-UIADM-017] - Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View

- **Mã tính năng**: `FEAT-UIADM-017`
- **Task ID**: `TASK-UIADM-17`
- **Mục tiêu tính năng**: Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02, BR-ADM-09
> - Chênh lệch với đặc tả: dựng đề thi thử không có trong đặc tả. Picker chỉ lấy câu `is_approved=true` (`exam-detail.ts:122`), hợp với BR-ADM-09.
> - Sai lệch với code: không có wizard 3 bước, không có bước "Xuất bản" (bảng `exams` không có cờ phát hành); tạo đề bằng modal ở `exam-list.ts`, gán câu ở `memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts` (route `/dashboard/exams/:id`, `memofit-admin/src/app/app.routes.ts:56`): picker tối đa 100 câu đã duyệt, thêm từng câu bằng `POST /api/exam-questions` (`exam-detail.ts:168`), gỡ câu, đổi thứ tự bằng nút lên/xuống (2 lệnh PUT liên tiếp, `exam-detail.ts:209-247`), không kéo-thả; không có `POST /api/v1/admin/exams/:id/questions`, không có `exam-builder-wizard` hay `question-selector-dialog`. Changelog ghi "Hoàn thành" bằng câu chung của Sprint 6 (đã đính chính).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Wizard dựng đề thi 3 bước: Bước 1 Nhập thông tin (Tên đề, Thời lượng 15p) -> Bước 2 Mở modal tích chọn câu hỏi từ ngân hàng -> Bước 3 Xem lại và Xuất bản.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- **Frontend Pattern**: Multi-Step Wizard Stepper, Question Picker Dialog with Filters, Drag Reorder Questions
- **Lý do lựa chọn & Cách áp dụng**: Quy trình tạo đề thi trực quan, ngăn ngừa sai sót khi gán câu hỏi.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
Xây dựng giao diện thực tế hoàn chỉnh cho `Trinh Dung De Thi va Chon Cau Hoi Exam Builder Stepper View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Clean Form Labels. Hiển thị tổng số câu đã chọn trên stepper..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- Tương tác với State Management: `POST /api/exams` (modal ở danh sách đề), `GET /api/questions?is_approved=true&limit=100`, `POST /api/exam-questions`, `PUT /api/exam-questions/:id`, `DELETE /api/exam-questions/:id`.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts` | Đã có (trang chi tiết đề, không phải wizard) | Wizard 3 bước tạo đề thi |
| `memofit-admin/src/app/components/exams/exam-detail/exam-detail.html` | Đã có | Template wizard tạo đề thi |
| `memofit-admin/src/app/components/exams/question-selector-dialog.component.ts` | Chưa có trong code (picker viết trong `exam-detail.html`) | Dialog tìm và tích chọn câu hỏi đưa vào đề |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi
- **Tầng Trình Diễn**: Clean Form Labels. Hiển thị tổng số câu đã chọn trên stepper..
- **Tầng Logic & State**: `POST /api/exams` (modal ở danh sách đề), `GET /api/questions?is_approved=true&limit=100`, `POST /api/exam-questions`, `PUT /api/exam-questions/:id`, `DELETE /api/exam-questions/:id`.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-017 Trinh Dung De Thi va Chon Cau Hoi

- Đặc tả kỹ thuật FEAT-UIADM-017: endpoint `POST /api/exams` (modal ở danh sách đề), `GET /api/questions?is_approved=true&limit=100`, `POST /api/exam-questions`, `PUT /api/exam-questions/:id`, `DELETE /api/exam-questions/:id`; bảng `exams`, `exam_questions`, `questions`; file chính `memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts`, `memofit-admin/src/app/components/exams/exam-detail/exam-detail.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-017] [[features/uiadm/FEAT-UIADM-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view/technical-spec|FEAT-UIADM-017 · technical-spec]]).
- Kiểm thử FEAT-UIADM-017: 10 test case `TC-FEAT-UIADM-017-01`…`TC-FEAT-UIADM-017-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-017] [[features/uiadm/FEAT-UIADM-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view/test-spec|FEAT-UIADM-017 · test-spec]]).
- Lịch sử FEAT-UIADM-017: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-017-trinh-dung-de-thi-va-chon-cau-hoi-exam-builder-stepper-view/changelog|FEAT-UIADM-017 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
