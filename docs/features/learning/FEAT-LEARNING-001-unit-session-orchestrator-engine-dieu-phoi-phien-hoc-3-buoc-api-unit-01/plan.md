---
id: features-learning-feat-learning-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01-plan
layer: 2-spoke
keywords: ["FEAT-LEARNING-001", "TASK-P3-01", "memofit-api", "quiz_sessions", "system_configurations", "/api/v1/client/units/:id/start", "/api/v1/client/units/submit-step", "/api/v1/client/units/finish.", "/api/v1/learning/sessions/start", "unit", "session", "orchestrator", "engine", "dieu", "phoi", "phien", "hoc", "buoc", "api"]
related_code: ["memofit-api/src/services/unit-session.service.js", "memofit-api/src/controllers/unit-session.controller.js", "memofit-api/src/routes/unit-session.routes.js"]
ai_links:
  - target: "[[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-001"
  - target: "[[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-LEARNING-001"
---

# Implementation Plan: [FEAT-LEARNING-001] - Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01

- **Mã tính năng**: `FEAT-LEARNING-001`
- **Task ID**: `TASK-P3-01`
- **Mục tiêu tính năng**: Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Điều phối phiên học Unit chuẩn 3 bước: Lật thẻ flashcard -> Đọc hiểu tương tác -> Sắp xếp/Dịch câu, quản lý trạng thái quiz_sessions.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- **Backend Pattern**: State Machine Pattern, Session Manager Pattern, Strategy Pattern (Step Handler)
- **Frontend Pattern**: N/A (Backend Engine)
- **Lý do lựa chọn & Cách áp dụng**: Điều phối chính xác trạng thái phiên học của học viên, tính toán tỷ lệ hoàn thành và mở khóa Unit kế tiếp.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
Triển khai chức năng `Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/unit-session.service.js` | Tạo mới | Khởi tạo session, nạp câu hỏi 3 bước, kiểm tra câu trả lời, lưu kết quả |
| `memofit-api/src/controllers/unit-session.controller.js` | Tạo mới | Endpoints bắt đầu Unit, nộp từng câu và hoàn thành bài |
| `memofit-api/src/routes/unit-session.routes.js` | Tạo mới | Routes /api/v1/client/units/:id/session kèm Swagger specs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- **Tầng Dữ Liệu**: POST /api/v1/client/units/:id/start, POST /api/v1/client/units/submit-step, POST /api/v1/client/units/finish. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

- Đặc tả kỹ thuật FEAT-LEARNING-001: endpoint `POST /api/v1/client/units/:id/start`, `POST /api/v1/client/units/submit-step`; bảng `quiz_sessions`, `system_configurations`; file chính `memofit-api/src/services/unit-session.service.js`, `memofit-api/src/controllers/unit-session.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-LEARNING-001] [[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/technical-spec|FEAT-LEARNING-001 · technical-spec]]).
- Kiểm thử FEAT-LEARNING-001: 10 test case `TC-FEAT-LEARNING-001-01`…`TC-FEAT-LEARNING-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-LEARNING-001] [[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/test-spec|FEAT-LEARNING-001 · test-spec]]).
- Lịch sử FEAT-LEARNING-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/learning/FEAT-LEARNING-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01/changelog|FEAT-LEARNING-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
