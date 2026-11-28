---
id: features-vocabulary-feat-vocabulary-001-api-crud-kho-tu-vung-va-bo-suu-tap-plan
layer: 2-spoke
keywords: ["FEAT-VOCABULARY-001", "TASK-P2-04", "memofit-api", "collections", "system_configurations", "vocabularies", "/api/v1/vocabularies", "/api/v1/collections.", "api", "crud", "kho", "vung", "suu", "tap"]
related_code: ["memofit-api/src/controllers/vocabularies.controller.js", "memofit-api/src/controllers/collections.controller.js", "memofit-api/src/routes/vocabularies.route.js"]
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

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-01, BR-ADM-02, BR-FND-01, BR-PAY-01, BR-PAY-02, BR-SYS-02
> - Chênh lệch với đặc tả: technical-spec tự đặt hạn mức Free `FREE_TIER_DAILY_VOCAB_LIMIT` = 20 từ/ngày, không có trong đặc tả (BR-PAY-02 khóa Free theo chủ đề 0–450, không theo số từ/ngày); technical-spec ghi `POST /vocabularies` cho `LEARNER / USER`, trái BR-SYS-02 (kho từ do Admin quản lý); tài liệu không nêu chặn Free/Pro tại API (BR-PAY-01); lọc theo cấp độ CEFR (OQ-05).
> - Sai lệch với code: không có `vocabulary.service.js`; logic nằm ở `memofit-api/src/controllers/vocabularies.controller.js`, `collections.controller.js`, route `vocabularies.route.js`, `collections.route.js` (đã sửa File Matrix). `POST/PUT/DELETE /vocabularies` cần `STAFF_CONTENT` (`vocabularies.route.js:66-73`). Không có bảng `topics`, `vocabulary_definitions`, `personal_notebooks`, `user_vocabularies`; cột thật `pos`, `ipa`, `meaning`, `audio_url`, `collocations` (`memofit-api/prisma/schema.prisma:340-367`). Khóa `FREE_TIER_DAILY_VOCAB_LIMIT` không được code dùng. Không kiểm tra `access_tier` khi học viên đọc từ vựng/bộ sưu tập PRO (xem FEAT-TOEIC-004, rủi ro 2). Tạo mảng từ dùng `createMany skipDuplicates`, từ trùng bị bỏ qua im lặng thay vì trả 409 (`vocabularies.controller.js:124-126`). DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-05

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
| `memofit-api/src/controllers/vocabularies.controller.js` | Sửa đổi | CRUD vocabularies, nhập Excel, sổ từ cá nhân với Prisma (không có tầng service riêng) |
| `memofit-api/src/controllers/collections.controller.js` | Sửa đổi | CRUD collections |
| `memofit-api/src/routes/vocabularies.route.js`, `memofit-api/src/routes/collections.route.js` | Sửa đổi | Routes /api/v1/vocabularies và /api/v1/collections kèm Swagger |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu
- **Tầng Dữ Liệu**: GET /api/v1/vocabularies, POST /api/v1/vocabularies, GET /api/v1/collections. Đầy đủ trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-VOCABULARY-001 API CRUD Kho Tu Vung va Bo Suu

- Đặc tả kỹ thuật FEAT-VOCABULARY-001: endpoint `GET /api/v1/vocabularies`, `POST /api/v1/vocabularies`; bảng `collections`, `system_configurations`, `vocabularies`; file chính `memofit-api/src/controllers/vocabularies.controller.js`, `memofit-api/src/controllers/collections.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-001] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/technical-spec|FEAT-VOCABULARY-001 · technical-spec]]).
- Kiểm thử FEAT-VOCABULARY-001: 10 test case `TC-FEAT-VOCABULARY-001-01`…`TC-FEAT-VOCABULARY-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-VOCABULARY-001] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/test-spec|FEAT-VOCABULARY-001 · test-spec]]).
- Lịch sử FEAT-VOCABULARY-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-001-api-crud-kho-tu-vung-va-bo-suu-tap/changelog|FEAT-VOCABULARY-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
