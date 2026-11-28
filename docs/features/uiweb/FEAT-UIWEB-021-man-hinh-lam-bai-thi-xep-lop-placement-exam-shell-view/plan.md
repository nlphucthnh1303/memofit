---
id: features-uiweb-feat-uiweb-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-021", "TASK-UIWEB-21", "memofit-web", "questions", "system_configurations", "/api/v1/exams/:id/submit", "man", "hinh", "lam", "bai", "thi", "xep", "lop", "placement", "exam", "shell", "view"]
related_code: ["memofit-web/src/features/exam/ExamRunnerView.tsx", "memofit-web/src/services/examService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-021"
  - target: "[[features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-021"
---

# Implementation Plan: [FEAT-UIWEB-021] - Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View

- **Mã tính năng**: `FEAT-UIWEB-021`
- **Task ID**: `TASK-UIWEB-21`
- **Mục tiêu tính năng**: Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-GRD-01, BR-LIM-03
> - Chênh lệch với đặc tả: Như FEAT-UIWEB-020. Chấm bằng so khớp chuỗi, không dùng AI (exams.controller.js:145-210), đúng tinh thần BR-GRD-01.
> - Sai lệch với code: Không có PlacementExamShellView / QuestionPalette / MultipleChoiceCard; màn thật `features/exam/ExamRunnerView.tsx`. Đồng hồ lấy `time_limit_minutes` (mặc định 30, dòng 20) và chuyển đỏ khi còn ≤ 60 giây, không phải 2 phút (dòng 76); không có hộp xác nhận khi còn câu chưa làm. Khi hết giờ, hàm nộp tự động là bản giữ từ lần render đầu nên gửi danh sách đáp án rỗng (ExamRunnerView.tsx:24-37,54-62): học viên bị chấm 0 dù đã làm. Dưới 1024px không vào được tab `exam`. Đã sửa đường dẫn file, endpoint.
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Màn hình thi trắc nghiệm: Đồng hồ đếm ngược 15:00 cố định trên header, lưới số câu 1-20 bên cạnh, các đáp án trắc nghiệm A-B-C-D, nút Nộp bài.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- **Frontend Pattern**: Exam Shell Pattern, Question Palette Grid, Countdown Auto-Submit Hook
- **Lý do lựa chọn & Cách áp dụng**: Giao diện tập trung chuẩn phòng thi, tự động nộp bài khi hết giờ đếm ngược.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Lam Bai Thi Xep Lop Placement Exam Shell View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Đồng hồ chuyển sang màu đỏ khi còn dưới 2 phút, nút Nộp bài có dialog xác nhận nếu còn câu chưa làm..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- Tương tác với State Management: Exam session: questions[], userAnswers: Record<number, string>, remainingSeconds..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/exam/ExamRunnerView.tsx` | Đã có | Đồng hồ, dãy số câu, phương án, nút nộp bài |
| `memofit-web/src/services/examService.ts` | Đã có | getExam, submitExam |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement
- **Tầng Trình Diễn**: Đồng hồ chuyển sang màu đỏ khi còn dưới 2 phút, nút Nộp bài có dialog xác nhận nếu còn câu chưa làm..
- **Tầng Logic & State**: Exam session: questions[], userAnswers: Record<number, string>, remainingSeconds..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-021 Man hinh Lam Bai Thi Xep Lop Placement

- Đặc tả kỹ thuật FEAT-UIWEB-021: endpoint `GET /api/v1/exams/:id`, `POST /api/v1/exams/:id/submit`; bảng `exams`, `exam_questions`, `questions`, `quiz_sessions`, `quiz_results`; file chính `memofit-web/src/features/exam/ExamRunnerView.tsx`, `memofit-web/src/services/examService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-021] [[features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view/technical-spec|FEAT-UIWEB-021 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-021: 10 test case `TC-FEAT-UIWEB-021-01`…`TC-FEAT-UIWEB-021-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-021] [[features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view/test-spec|FEAT-UIWEB-021 · test-spec]]).
- Lịch sử FEAT-UIWEB-021: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-021-man-hinh-lam-bai-thi-xep-lop-placement-exam-shell-view/changelog|FEAT-UIWEB-021 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
