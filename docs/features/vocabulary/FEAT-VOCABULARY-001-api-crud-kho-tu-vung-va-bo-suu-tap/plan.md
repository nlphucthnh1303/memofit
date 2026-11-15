---
id: features-vocabulary-feat-vocabulary-001-api-crud-kho-tu-vung-va-bo-suu-tap-plan
layer: 2-spoke
keywords: ["FEAT-VOCABULARY-001", "TASK-P2-04", "memofit-api", "collections", "system_configurations", "vocabularies", "/api/v1/vocabularies", "/api/v1/collections.", "api", "crud", "kho", "vung", "suu", "tap"]
related_code: ["memofit-api/src/services/vocabulary.service.js", "memofit-api/src/controllers/vocabulary.controller.js", "memofit-api/src/routes/vocabulary.routes.js"]
ai_links:
  - target: "[[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-001"
  - target: "[[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-VOCABULARY-001"
---

# Implementation Plan: [FEAT-VOCABULARY-001] - API CRUD Kho Tu Vung va Bo Suu Tap

- **Mã tính năng**: `FEAT-VOCABULARY-001`
- **Task ID**: `TASK-P2-04`
- **Mục tiêu tính năng**: API CRUD Kho Tu Vung va Bo Suu Tap
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản lý kho từ điển chi tiết (IPA, loại từ, nghĩa tiếng Việt, audio phát âm, ví dụ, collocations) và bộ sưu tập chủ đề.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- **Backend Pattern**: Repository-Service Pattern, Specification Pattern (Filters & Search)
- **Frontend Pattern**: N/A (Backend API)
- **Lý do lựa chọn & Cách áp dụng**: Hỗ trợ tìm kiếm từ vựng đa tiêu chí (theo tag, collection, cấp độ CEFR) hiệu năng cao.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
Triển khai chức năng `API CRUD Kho Tu Vung va Bo Suu Tap` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/vocabulary.service.js` | Tạo mới/Sửa | CRUD collections, vocabularies, tags với Prisma |
| `memofit-api/src/controllers/vocabulary.controller.js` | Sửa đổi | Endpoints quản lý từ vựng và collections |
| `memofit-api/src/routes/vocabulary.routes.js` | Sửa đổi | Routes /api/v1/vocabularies và /collections kèm Swagger |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- **Tầng Dữ Liệu**: GET /api/v1/vocabularies, POST /api/v1/vocabularies, GET /api/v1/collections. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu

- Đặc tả kỹ thuật FEAT-VOCABULARY-001: endpoint `GET /api/v1/vocabularies`, `POST /api/v1/vocabularies`; bảng `collections`, `system_configurations`, `vocabularies`; file chính `memofit-api/src/services/vocabulary.service.js`, `memofit-api/src/controllers/vocabulary.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-001] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/technical-spec|FEAT-VOCABULARY-001 · technical-spec]]).
- Kiểm thử FEAT-VOCABULARY-001: 10 test case `TC-FEAT-VOCABULARY-001-01`…`TC-FEAT-VOCABULARY-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-VOCABULARY-001] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/test-spec|FEAT-VOCABULARY-001 · test-spec]]).
- Lịch sử FEAT-VOCABULARY-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/changelog|FEAT-VOCABULARY-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
