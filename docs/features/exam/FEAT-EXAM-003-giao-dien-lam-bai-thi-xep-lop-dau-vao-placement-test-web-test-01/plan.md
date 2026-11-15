---
id: features-exam-feat-exam-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01-plan
layer: 2-spoke
keywords: ["FEAT-EXAM-003", "TASK-P4-12", "memofit-web", "exam_questions", "exams", "system_configurations", "/api/v1/exams/placement/submit", "giao", "dien", "lam", "bai", "thi", "xep", "lop", "dau", "vao", "placement", "test", "web"]
related_code: ["memofit-web/src/features/exam/PlacementTestView.tsx", "memofit-web/src/features/exam/ExamTimer.tsx", "memofit-web/src/features/exam/ExamResultCard.tsx"]
ai_links:
  - target: "[[features/exam/FEAT-EXAM-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-EXAM-003"
  - target: "[[features/exam/FEAT-EXAM-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-EXAM-003"
---

# Implementation Plan: [FEAT-EXAM-003] - Giao dien Lam Bai thi Xep lop Dau vao Placement Test WEB-TEST-01

- **Mã tính năng**: `FEAT-EXAM-003`
- **Task ID**: `TASK-P4-12`
- **Mục tiêu tính năng**: Giao dien Lam Bai thi Xep lop Dau vao Placement Test WEB-TEST-01
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Giao diện làm bài thi Placement Test cho học viên: đếm ngược thời gian, điều hướng câu hỏi, nộp bài và màn hình chúc mừng xếp cấp độ.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
- **Backend Pattern**: N/A (Frontend Web)
- **Frontend Pattern**: Multi-step Wizard Pattern, Timer Hook Pattern, Strict UI Guardrails
- **Lý do lựa chọn & Cách áp dụng**: Giao diện tập trung, không phân tâm, tự động thu bài khi hết giờ đếm ngược.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
Triển khai chức năng `Giao dien Lam Bai thi Xep lop Dau vao Placement Test WEB-TEST-01` cho phân hệ `memofit-web`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/exam/PlacementTestView.tsx` | Tạo mới/Sửa | Màn hình thi trắc nghiệm đa kỹ năng |
| `memofit-web/src/features/exam/ExamTimer.tsx` | Tạo mới | Đồng hồ đếm ngược thời gian thi |
| `memofit-web/src/features/exam/ExamResultCard.tsx` | Tạo mới | Hiển thị kết quả điểm số và cấp độ CEFR được xếp |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau
- **Tầng Dữ Liệu**: Gọi API /api/v1/exams/placement và /api/v1/exams/:id/submit. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-EXAM-003 Giao dien Lam Bai thi Xep lop Dau

- Đặc tả kỹ thuật FEAT-EXAM-003: endpoint `POST /api/v1/exams/placement/submit`; bảng `exam_questions`, `exams`, `system_configurations`; file chính `memofit-web/src/features/exam/PlacementTestView.tsx`, `memofit-web/src/features/exam/ExamTimer.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-EXAM-003] [[features/exam/FEAT-EXAM-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01/technical-spec|FEAT-EXAM-003 · technical-spec]]).
- Kiểm thử FEAT-EXAM-003: 10 test case `TC-FEAT-EXAM-003-01`…`TC-FEAT-EXAM-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-EXAM-003] [[features/exam/FEAT-EXAM-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01/test-spec|FEAT-EXAM-003 · test-spec]]).
- Lịch sử FEAT-EXAM-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/exam/FEAT-EXAM-003-giao-dien-lam-bai-thi-xep-lop-dau-vao-placement-test-web-test-01/changelog|FEAT-EXAM-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
