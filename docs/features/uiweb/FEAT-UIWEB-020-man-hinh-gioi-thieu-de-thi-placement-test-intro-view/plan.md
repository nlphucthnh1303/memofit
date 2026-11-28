---
id: features-uiweb-feat-uiweb-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-020", "TASK-UIWEB-20", "memofit-web", "system_configurations", "/api/v1/exams", "man", "hinh", "gioi", "thieu", "thi", "placement", "test", "intro", "view"]
related_code: ["memofit-web/src/features/exam/ExamView.tsx", "memofit-web/src/features/exam/ExamIntroView.tsx"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-020"
  - target: "[[features/uiweb/FEAT-UIWEB-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-020"
---

# Implementation Plan: [FEAT-UIWEB-020] - Man hinh Gioi Thieu De Thi Placement Test Intro View

- **Mã tính năng**: `FEAT-UIWEB-020`
- **Task ID**: `TASK-UIWEB-20`
- **Mục tiêu tính năng**: Man hinh Gioi Thieu De Thi Placement Test Intro View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-GRD-01
> - Chênh lệch với đặc tả: Thi thử / Kiểm tra xếp lớp không có trong đặc tả; kết quả theo thang CEFR thay vì dải điểm TOEIC (OQ-05).
> - Sai lệch với code: Không có PlacementIntroView / ExamRuleCard và không có `GET /api/v1/exams/placement/intro`; màn thật `features/exam/ExamView.tsx` (danh sách đề) và `ExamIntroView.tsx`, đọc `GET /api/v1/exams`, `GET /api/v1/exams/:id` (examService.ts:47,52). Số câu và thời gian lấy từ đề, không cố định 20 câu / 15 phút (đề seed: 10 câu, 25 phút, memofit-api/prisma/seed_master.js:1193-1206). Tab tên "Thi thử TOEIC" (navItems.ts:31) nhưng tiêu đề màn là "Kiểm tra xếp lớp CEFR" (ExamView.tsx:95). Dưới 1024px không có lối vào tab `exam` (Sidebar.tsx:39, BottomNav.tsx:8). Changelog nhắc video bài giảng, VideoView.tsx không được render (đã ghi chú sửa). Đã sửa đường dẫn file, endpoint, số liệu đề.
> - Điểm chờ chốt: OQ-19, OQ-05

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Màn hình giới thiệu bài kiểm tra xếp lớp: thông báo quy chế thi (20 câu, 15 phút, không tính điểm phạt), nút 'Bắt đầu làm bài thi'.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
- **Frontend Pattern**: Intro Card Pattern, Test Specification Checklist, Clean Typography
- **Lý do lựa chọn & Cách áp dụng**: Tạo tâm lý thoải mái, tự tin cho học viên trước khi làm bài đánh giá đầu vào.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
Xây dựng giao diện thực tế hoàn chỉnh cho `Man hinh Gioi Thieu De Thi Placement Test Intro View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Giao diện trang trọng, nút 'Bắt đầu làm bài' nổi bật với viền sáng nhẹ..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
- Tương tác với State Management: Metadata đề lấy từ GET /api/v1/exams/:id (`time_limit_minutes`, `total_questions`; đề seed hiện có 10 câu, 25 phút).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/exam/ExamView.tsx` | Đã có | Danh sách đề và điều phối LIST → INTRO → RUNNING → RESULT |
| `memofit-web/src/features/exam/ExamIntroView.tsx` | Đã có | Thời gian, số câu, 3 quy định trước khi thi, nút bắt đầu |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test
- **Tầng Trình Diễn**: Giao diện trang trọng, nút 'Bắt đầu làm bài' nổi bật với viền sáng nhẹ..
- **Tầng Logic & State**: Metadata đề lấy từ GET /api/v1/exams/:id (`time_limit_minutes`, `total_questions`; đề seed hiện có 10 câu, 25 phút).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-020 Man hinh Gioi Thieu De Thi Placement Test

- Đặc tả kỹ thuật FEAT-UIWEB-020: endpoint `GET /api/v1/exams`, `GET /api/v1/exams/:id`; bảng `exams`, `exam_questions`, `questions`, `quiz_sessions`, `quiz_results`; file chính `memofit-web/src/features/exam/ExamView.tsx`, `memofit-web/src/features/exam/ExamIntroView.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-020] [[features/uiweb/FEAT-UIWEB-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view/technical-spec|FEAT-UIWEB-020 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-020: 10 test case `TC-FEAT-UIWEB-020-01`…`TC-FEAT-UIWEB-020-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-020] [[features/uiweb/FEAT-UIWEB-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view/test-spec|FEAT-UIWEB-020 · test-spec]]).
- Lịch sử FEAT-UIWEB-020: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-020-man-hinh-gioi-thieu-de-thi-placement-test-intro-view/changelog|FEAT-UIWEB-020 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
