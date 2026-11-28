---
id: features-uiweb-feat-uiweb-022-man-hinh-bao-cao-xep-lop-placement-result-score-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-022", "TASK-UIWEB-22", "memofit-web", "system_configurations", "/api/v1/exams/:id/submit", "man", "hinh", "bao", "cao", "xep", "lop", "placement", "result", "score", "view"]
related_code: ["memofit-web/src/features/exam/ExamResultView.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-022"
  - target: "[[features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-022"
---

# Implementation Plan: [FEAT-UIWEB-022] - Man hinh Bao Cao Xep Lop Placement Result Score View

- **Mã tính năng**: `FEAT-UIWEB-022`
- **Task ID**: `TASK-UIWEB-22`
- **Mục tiêu tính năng**: Man hinh Bao Cao Xep Lop Placement Result Score View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-GRD-01
> - Chênh lệch với đặc tả: Như FEAT-UIWEB-020. Kết quả quy ra CEFR A1–C2 theo % đúng kèm `estimated_toeic` cố định theo bậc (exams.controller.js:212-232), không có căn cứ ETS (OQ-05).
> - Sai lệch với code: Không có PlacementResultView / CefrLevelBadge / SkillBreakdownCard; `features/exam/ExamResultView.tsx` chỉ có cấp CEFR, % đúng, số câu đúng; không có phân tích Từ vựng / Ngữ pháp / Đọc hiểu, không hiện `estimated_toeic`. Nút "Khám phá lộ trình Band X" chỉ chuyển sang tab Nền tảng, không lưu cấp độ (ExamView.tsx:84-87); Saga Map / lộ trình đã bị gỡ. Đã sửa đường dẫn file, kịch bản test-spec mục 5.2.
> - Điểm chờ chốt: OQ-19, OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Báo cáo năng lực đầu vào: Cấp độ CEFR được xếp (ví dụ: B1 Intermediate), số câu đúng 16/20, phân tích điểm mạnh/yếu, nút 'Bắt đầu lộ trình phù hợp'.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
- **Frontend Pattern**: Scorecard Result Pattern, CEFR Level Badge Motion, Recommendations Card
- **Lý do lựa chọn & Cách áp dụng**: Mang lại sự hài lòng và định hướng rõ ràng cho học viên sau khi hoàn thành bài test.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Bao Cao Xep Lop Placement Result Score View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Huy hiệu CEFR có animation xoay nhẹ khi xuất hiện, nút 'Bắt đầu học ngay' dẫn thẳng vào lộ trình..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
- Tương tác với State Management: Result payload từ POST /api/v1/exams/:id/submit: score_percent, correct_count, total_questions, cefr_level ('A1'…'C2'), estimated_toeic; không có breakdown.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/exam/ExamResultView.tsx` | Đã có | Cấp CEFR, % đúng, số câu đúng, nút chuyển sang tab Nền tảng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result
- **Tầng Trình Diễn**: Huy hiệu CEFR có animation xoay nhẹ khi xuất hiện, nút 'Bắt đầu học ngay' dẫn thẳng vào lộ trình..
- **Tầng Logic & State**: Result payload từ POST /api/v1/exams/:id/submit: score_percent, correct_count, total_questions, cefr_level ('A1'…'C2'), estimated_toeic; không có breakdown.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-022 Man hinh Bao Cao Xep Lop Placement Result

- Đặc tả kỹ thuật FEAT-UIWEB-022: endpoint `POST /api/v1/exams/:id/submit`; bảng `exams`, `exam_questions`, `questions`, `quiz_sessions`, `quiz_results`; file chính `memofit-web/src/features/exam/ExamResultView.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-022] [[features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/technical-spec|FEAT-UIWEB-022 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-022: 10 test case `TC-FEAT-UIWEB-022-01`…`TC-FEAT-UIWEB-022-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-022] [[features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/test-spec|FEAT-UIWEB-022 · test-spec]]).
- Lịch sử FEAT-UIWEB-022: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-022-man-hinh-bao-cao-xep-lop-placement-result-score-view/changelog|FEAT-UIWEB-022 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
