---
id: features-exam-feat-exam-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong-plan
layer: 2-spoke
keywords: ["FEAT-EXAM-001", "TASK-P4-10", "memofit-api", "exam_questions", "exams", "system_configurations", "/api/v1/exams/placement", "/api/v1/exams/:id/submit.", "/api/v1/exams/start", "/api/v1/exams/submit", "api", "quan", "thi", "danh", "gia", "nang", "luc", "cham", "diem", "dong"]
related_code: ["memofit-api/src/services/exam.service.js", "memofit-api/src/controllers/exam.controller.js", "memofit-api/src/routes/exam.routes.js"]
ai_links:
  - target: "[[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-EXAM-001"
  - target: "[[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-EXAM-001"
---

# Implementation Plan: [FEAT-EXAM-001] - API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong

- **Mã tính năng**: `FEAT-EXAM-001`
- **Task ID**: `TASK-P4-10`
- **Mục tiêu tính năng**: API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản lý ngân hàng đề thi đánh giá (Placement Test, đề cuối khóa): gắn câu hỏi qua exam_questions, chấm điểm tự động và xếp cấp độ CEFR.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- **Backend Pattern**: Strategy Pattern (Exam Scoring Strategy), Session Manager Pattern
- **Frontend Pattern**: N/A (Backend Exam Service)
- **Lý do lựa chọn & Cách áp dụng**: Thuật toán tính điểm đa kỹ năng, tự động map điểm số sang Level CEFR (A1 -> C2) chuẩn xác.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
Triển khai chức năng `API Quan ly De thi Danh gia Nang luc va Cham diem Tu dong` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/exam.service.js` | Tạo mới/Sửa | CRUD exams, nạp đề thi, chấm điểm và xếp cấp độ CEFR |
| `memofit-api/src/controllers/exam.controller.js` | Sửa đổi | Endpoints lấy đề thi, nộp bài thi và nhận kết quả |
| `memofit-api/src/routes/exam.routes.js` | Sửa đổi | Routes /api/v1/exams kèm Swagger specs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang
- **Tầng Dữ Liệu**: GET /api/v1/exams/placement, POST /api/v1/exams/:id/submit. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-EXAM-001 API Quan ly De thi Danh gia Nang

- Đặc tả kỹ thuật FEAT-EXAM-001: endpoint `GET /api/v1/exams/placement`, `POST /api/v1/exams/:id/submit.`; bảng `exam_questions`, `exams`, `system_configurations`; file chính `memofit-api/src/services/exam.service.js`, `memofit-api/src/controllers/exam.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-EXAM-001] [[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/technical-spec|FEAT-EXAM-001 · technical-spec]]).
- Kiểm thử FEAT-EXAM-001: 10 test case `TC-FEAT-EXAM-001-01`…`TC-FEAT-EXAM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-EXAM-001] [[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/test-spec|FEAT-EXAM-001 · test-spec]]).
- Lịch sử FEAT-EXAM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/exam/FEAT-EXAM-001-api-quan-ly-de-thi-danh-gia-nang-luc-va-cham-diem-tu-dong/changelog|FEAT-EXAM-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
