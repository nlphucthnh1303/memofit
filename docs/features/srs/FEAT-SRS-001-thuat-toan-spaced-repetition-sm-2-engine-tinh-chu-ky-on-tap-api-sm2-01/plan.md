---
id: features-srs-feat-srs-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01-plan
layer: 2-spoke
keywords: ["FEAT-SRS-001", "TASK-P4-01", "memofit-api", "system_configurations", "user_vocabulary_progress", "/api/v1/client/srs/due-words", "/api/v1/client/srs/review.", "/api/v1/srs/due-words", "/api/v1/srs/review", "thuat", "toan", "spaced", "repetition", "engine", "tinh", "chu", "tap", "api", "sm2"]
related_code: ["memofit-api/src/services/sm2.service.js", "memofit-api/src/services/srs-progress.service.js", "memofit-api/src/controllers/srs.controller.js", "memofit-api/src/routes/srs.routes.js"]
ai_links:
  - target: "[[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-SRS-001"
  - target: "[[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-SRS-001"
---

# Implementation Plan: [FEAT-SRS-001] - Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01

- **Mã tính năng**: `FEAT-SRS-001`
- **Task ID**: `TASK-P4-01`
- **Mục tiêu tính năng**: Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) / Pro | Thinking: High
- **Lý do**: Triển khai thuật toán Spaced Repetition SuperMemo-2 (SM-2): tính Ease Factor, Interval Days, cập nhật bảng user_vocabulary_progress.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- **Backend Pattern**: Strategy Pattern (SRS Algorithm Strategy), Pure Domain Service Pattern
- **Frontend Pattern**: N/A (Backend Core Engine)
- **Lý do lựa chọn & Cách áp dụng**: Tách biệt công thức toán học SM-2 thành pure service độc lập, không phụ thuộc framework, dễ viết unit test.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
Triển khai chức năng `Thuat toan Spaced Repetition SM-2 Engine Tinh Chu ky On tap API-SM2-01` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/sm2.service.js` | Tạo mới | Công thức SM-2: tính toán EF, khoảng cách ngày ôn tập theo rating 0-5 |
| `memofit-api/src/services/srs-progress.service.js` | Tạo mới | Truy vấn danh sách từ đến hạn ôn (Due Words) và cập nhật tiến trình |
| `memofit-api/src/controllers/srs.controller.js` | Tạo mới | Endpoints lấy từ cần ôn và gửi rating ôn tập |
| `memofit-api/src/routes/srs.routes.js` | Tạo mới | Routes /api/v1/client/srs/due-words và /review kèm Swagger specs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu
- **Tầng Dữ Liệu**: GET /api/v1/client/srs/due-words, POST /api/v1/client/srs/review. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-SRS-001 Thuat toan Spaced Repetition SM-2 Engine Tinh Chu

- Đặc tả kỹ thuật FEAT-SRS-001: endpoint `GET /api/v1/client/srs/due-words`, `POST /api/v1/client/srs/review.`; bảng `system_configurations`, `user_vocabulary_progress`; file chính `memofit-api/src/services/sm2.service.js`, `memofit-api/src/services/srs-progress.service.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-SRS-001] [[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/technical-spec|FEAT-SRS-001 · technical-spec]]).
- Kiểm thử FEAT-SRS-001: 10 test case `TC-FEAT-SRS-001-01`…`TC-FEAT-SRS-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-SRS-001] [[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/test-spec|FEAT-SRS-001 · test-spec]]).
- Lịch sử FEAT-SRS-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/srs/FEAT-SRS-001-thuat-toan-spaced-repetition-sm-2-engine-tinh-chu-ky-on-tap-api-sm2-01/changelog|FEAT-SRS-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
