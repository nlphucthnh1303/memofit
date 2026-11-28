---
id: features-uiadm-feat-uiadm-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-013", "TASK-UIADM-13", "memofit-admin", "questions", "system_configurations", "/api/v1/admin/questions/pending", "/api/v1/admin/questions/:id/approve..", "/api/v1/ai/questions/:id/approve", "/api/v1/dashboard/admin-summary", "trang", "ngan", "hang", "cau", "hoi", "phe", "duyet", "question", "bank", "approval", "table"]
related_code: ["memofit-admin/src/app/components/question-bank/question-bank.ts", "memofit-admin/src/app/components/question-bank/question-bank.html", "memofit-admin/src/app/services/ai.service.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-013"
  - target: "[[features/uiadm/FEAT-UIADM-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-013"
---

# Implementation Plan: [FEAT-UIADM-013] - Trang Ngan Hang Cau Hoi va Phe Duyet Question Bank Approval Table View

- **Mã tính năng**: `FEAT-UIADM-013`
- **Task ID**: `TASK-UIADM-13`
- **Mục tiêu tính năng**: Trang Ngan Hang Cau Hoi va Phe Duyet Question Bank Approval Table View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-03, BR-ADM-04, BR-ADM-08, BR-ADM-09, BR-LIM-02, BR-PAY-01
> - Chênh lệch với đặc tả: tài liệu chỉ có Duyệt nhanh hoặc Xóa theo `is_approved`; thiếu xem bản nháp cạnh đề gốc, sửa câu chữ, kiểm tính duy nhất của đáp án và giải thích (BR-ADM-08); thiếu Từ chối và gắn cờ Free/Pro tại bước Xuất bản (BR-ADM-09); thiếu nhãn độ khó 450/650/800+ và dạng bẫy (BR-ADM-04). Luồng hiện hành mô tả thêm ở FEAT-TOEIC-010
> - Sai lệch với code: màn thật là `components/question-bank/question-bank.ts|html`; API `GET /api/questions` (lọc is_approved, is_ai_generated, is_reference, skill, access_tier, cefr_level, tối đa 100) và duyệt `PUT /api/questions/:id/moderate` (memofit-api/src/routes/questions.route.js:33, 37-39), không có `/api/v1/admin/questions/pending`, `/approve`; nút "Hoãn" chỉ trả câu đã duyệt về chờ duyệt, không có trạng thái Từ chối (question-bank.ts:112-124); nút chính đầu trang "Duyệt tất cả câu chờ" duyệt hàng loạt không cần xem (question-bank.ts:172-179); chỉ hiện nhãn "AI · từ #id", không hiện đề gốc, không hiện giải thích, không sửa được dù API moderate cho sửa câu hỏi và đáp án (memofit-api/src/controllers/questions.controller.js:419-442); cho gắn Template chuẩn với mọi câu kể cả nháp AI (question-bank.ts:126-143); cờ FREE/PRO đổi được bất kỳ lúc nào; `questions.is_approved` mặc định true, không có cột độ khó theo điểm hay dạng bẫy (memofit-api/prisma/schema.prisma:391-433)
> - Điểm chờ chốt: OQ-05, OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Ngân hàng câu hỏi & Duyệt nội dung: Danh sách câu hỏi chờ duyệt (`is_approved = false`), xem trước câu hỏi hiển thị ra sao, nút Duyệt nhanh hoặc Xóa câu hỏi.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
- **Frontend Pattern**: Approval Queue Pattern, Modal Preview Question, Status Toggle
- **Lý do lựa chọn & Cách áp dụng**: Kiểm soát chất lượng học liệu trước khi xuất bản ra ứng dụng của học viên.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Ngan Hang Cau Hoi va Phe Duyet Question Bank Approval Table View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Hàng câu hỏi chưa duyệt có badge màu vàng 'Chờ duyệt', nút Duyệt màu xanh nổi bật..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
- Tương tác với State Management: `GET /api/questions?is_approved=false`, `PUT /api/questions/:id/moderate` (is_approved), `PUT /api/questions/:id` (is_reference, access_tier), `DELETE /api/questions/:id`.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/question-bank/question-bank.ts` | Hiện có | Tab trạng thái, lọc kỹ năng/gói/CEFR, duyệt, hoãn, gắn Template, đổi gói, xóa |
| `memofit-admin/src/app/components/question-bank/question-bank.html` | Hiện có | Bảng câu hỏi có badge Chờ duyệt/Đã duyệt |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet
- **Tầng Trình Diễn**: Hàng câu hỏi chưa duyệt có badge màu vàng 'Chờ duyệt', nút Duyệt màu xanh nổi bật..
- **Tầng Logic & State**: `GET /api/questions?is_approved=false`, `PUT /api/questions/:id/moderate` (is_approved), `PUT /api/questions/:id` (is_reference, access_tier), `DELETE /api/questions/:id`.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-013 Trang Ngan Hang Cau Hoi va Phe Duyet

- Đặc tả kỹ thuật FEAT-UIADM-013: endpoint `GET /api/questions`, `PUT /api/questions/:id/moderate`, `PUT/DELETE /api/questions/:id`; bảng `questions`; file chính `memofit-admin/src/app/components/question-bank/question-bank.ts`, `memofit-admin/src/app/components/question-bank/question-bank.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-013] [[features/uiadm/FEAT-UIADM-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view/technical-spec|FEAT-UIADM-013 · technical-spec]]).
- Kiểm thử FEAT-UIADM-013: 10 test case `TC-FEAT-UIADM-013-01`…`TC-FEAT-UIADM-013-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-013] [[features/uiadm/FEAT-UIADM-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view/test-spec|FEAT-UIADM-013 · test-spec]]).
- Lịch sử FEAT-UIADM-013: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-013-trang-ngan-hang-cau-hoi-va-phe-duyet-question-bank-approval-table-view/changelog|FEAT-UIADM-013 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
