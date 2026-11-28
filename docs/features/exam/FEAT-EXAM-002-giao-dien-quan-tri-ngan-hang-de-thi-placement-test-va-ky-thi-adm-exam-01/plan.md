---
id: features-exam-feat-exam-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01-plan
layer: 2-spoke
keywords: ["FEAT-EXAM-002", "TASK-P4-11", "memofit-admin", "exam_questions", "exams", "system_configurations", "/api/v1/exams/placement/submit", "giao", "dien", "quan", "tri", "ngan", "hang", "thi", "placement", "test", "adm", "exam"]
related_code: ["memofit-admin/src/app/components/exams/exam-list/exam-list.ts", "memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts", "memofit-admin/src/app/services/exams.service.ts", "memofit-admin/src/app/services/exam-questions.service.ts"]
ai_links:
  - target: "[[features/exam/FEAT-EXAM-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-EXAM-002"
  - target: "[[features/exam/FEAT-EXAM-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-EXAM-002"
---

# Implementation Plan: [FEAT-EXAM-002] - Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01

- **Mã tính năng**: `FEAT-EXAM-002`
- **Task ID**: `TASK-P4-11`
- **Mục tiêu tính năng**: Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-SYS-02, BR-ADM-03, BR-ADM-09
> - Chênh lệch với đặc tả: Đề thi xếp lớp không có trong đặc tả. Đề chỉ lấy câu đã duyệt (`exam-detail.ts:122`) nhưng bản thân đề không có trạng thái xuất bản và cờ Free/Pro (BR-ADM-09 nếu giữ tính năng); nhãn CEFR (OQ-05).
> - Sai lệch với code: Không có `exam-list.component.ts`, `exam-builder.component.ts`, `/api/v1/admin/exams`. Code thật: `memofit-admin/src/app/components/exams/exam-list/exam-list.ts`, `exam-detail/exam-detail.ts` (thêm, gỡ, đổi thứ tự câu `exam-detail.ts:159-245`), route `/dashboard/exams/list`, `/dashboard/exams/:id` (`src/app/app.routes.ts:55-56`), gọi `/api/v1/exams` (`src/app/services/exams.service.ts:13`) và `/api/v1/exam-questions` (`src/app/services/exam-questions.service.ts:19`); quyền ghi `STAFF_CONTENT` (`memofit-api/src/routes/exams.route.js:27-32`). Technical-spec cũ ghi endpoint nộp bài học viên và vai trò LEARNER; test-spec dùng vai trò `CONTENT_EDITOR` và bảng `exam_submissions` không tồn tại. DTO, response và mẫu lỗi RFC 7807 ở mục 2.2–2.4 technical-spec là mẫu chung, chưa khớp code (API trả `{ success: false, error: { code, message }, timestamp }`, `memofit-api/src/utils/apiResponse.js:28-39`).
> - Điểm chờ chốt: OQ-19, OQ-05, OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: CMS Đề thi trên Admin: tạo bài thi Placement Test, chọn câu hỏi từ ngân hàng câu hỏi, đặt thời lượng thi và tiêu chí đạt.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Form Stepper Pattern, Drag-and-Drop Question Picker
- **Lý do lựa chọn & Cách áp dụng**: Giúp quản trị viên dễ dàng tạo đề thi và cấu hình thang điểm rõ ràng.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
Triển khai chức năng `Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/exams/exam-list/exam-list.ts` (+ `.html`) | Hiện có | Danh sách đề, form tạo/sửa đề (route `/dashboard/exams/list`) |
| `memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts` (+ `.html`) | Hiện có | Chi tiết đề, chọn câu đã duyệt từ ngân hàng, sắp thứ tự (route `/dashboard/exams/:id`) |
| `memofit-admin/src/app/services/exams.service.ts`, `memofit-admin/src/app/services/exam-questions.service.ts` | Hiện có | Gọi `/api/v1/exams`, `/api/v1/exam-questions` |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- **Tầng Dữ Liệu**: Kết nối API /api/v1/exams và /api/v1/exam-questions (không có /api/v1/admin/exams). Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

- Đặc tả kỹ thuật FEAT-EXAM-002: endpoint `/api/v1/exams`, `/api/v1/exam-questions`; bảng `exams`, `exam_questions`, `questions`; file chính `memofit-admin/src/app/components/exams/exam-list/exam-list.ts`, `memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-EXAM-002] [[features/exam/FEAT-EXAM-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01/technical-spec|FEAT-EXAM-002 · technical-spec]]).
- Kiểm thử FEAT-EXAM-002: 10 test case `TC-FEAT-EXAM-002-01`…`TC-FEAT-EXAM-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-EXAM-002] [[features/exam/FEAT-EXAM-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01/test-spec|FEAT-EXAM-002 · test-spec]]).
- Lịch sử FEAT-EXAM-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/exam/FEAT-EXAM-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01/changelog|FEAT-EXAM-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
