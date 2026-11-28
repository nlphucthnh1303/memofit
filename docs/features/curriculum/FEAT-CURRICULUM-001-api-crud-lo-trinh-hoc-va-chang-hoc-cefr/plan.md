---
id: features-curriculum-feat-curriculum-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr-plan
layer: 2-spoke
keywords: ["FEAT-CURRICULUM-001", "TASK-P2-01", "memofit-api", "learning_paths", "path_stages", "path_topics", "reading_passages", "system_configurations", "/api/v1/admin/paths", "/api/v1/admin/stages.", "/api/v1/curriculum/paths", "api", "crud", "trinh", "hoc", "chang", "cefr"]
related_code: ["memofit-api/src/services/curriculum.service.js", "memofit-api/src/controllers/curriculum.controller.js", "memofit-api/src/routes/curriculum.route.js"]
ai_links:
  - target: "[[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CURRICULUM-001"
  - target: "[[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CURRICULUM-001"
---

# Implementation Plan: [FEAT-CURRICULUM-001] - API CRUD Lo trinh Hoc va Chang hoc CEFR

- **Mã tính năng**: `FEAT-CURRICULUM-001`
- **Task ID**: `TASK-P2-01`
- **Mục tiêu tính năng**: API CRUD Lo trinh Hoc va Chang hoc CEFR
- **Phân hệ mục tiêu**: `memofit-api`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-PAY-01, BR-ADM-09 (liên đới)
> - Chênh lệch với đặc tả: "Khung lộ trình CEFR & ải học" nằm trong danh sách OQ-19. test-spec mô tả mở khóa ải tuần tự (403 `ERR_UNIT_LOCKED`) và nhảy cóc theo bài Placement, không có trong đặc tả. Gắn nhãn CEFR A1–C2 (OQ-05).
> - Sai lệch với code: route thật `memofit-api/src/routes/curriculum.route.js`, mount `/api/v1/curriculum/...` (`curriculum.route.js:19-34`); không có `/api/v1/admin/paths`, `/admin/stages`, `/curriculum/units/:unitId` (đã sửa). Bảng thật `learning_paths` (`target_band`), `path_topics`, `path_stages` (`order_index`; không có `stage_number`, `cefr_level`, `is_unlocked`), `reading_passages`, `user_path_progress`; không có `courses`, `levels`, `units`, `cefr_levels`. Code không có logic khóa/mở ải. Web không còn gọi API này: `memofit-web/src/services/curriculumService.ts` và `learningService.startStageSession/completeStageSession` không còn nơi dùng. `GET /curriculum/stages/:id` trả cả câu hỏi chưa duyệt và không kiểm tra gói (`memofit-api/src/services/curriculum.service.js:125-136`). DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-19, OQ-05 (FEAT-TOEIC-001 Q4)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản lý dữ liệu phân cấp 4 tầng: Learning Path -> Topics -> Stages (Units) -> Reading Passages.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- **Backend Pattern**: Repository-Service Pattern, Unit of Work, Nested Transaction
- **Frontend Pattern**: N/A (Backend API)
- **Lý do lựa chọn & Cách áp dụng**: Đảm bảo tính nhất quán dữ liệu phân cấp khi xóa hoặc sắp xếp thứ tự chặng học (Stages).

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
Triển khai chức năng `API CRUD Lo trinh Hoc va Chang hoc CEFR` cho phân hệ `memofit-api`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
1. **Phân hệ trực tiếp**: `memofit-api`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-api/src/services/curriculum.service.js` | Tạo mới | CRUD learning_paths, path_topics, path_stages, reading_passages |
| `memofit-api/src/controllers/curriculum.controller.js` | Tạo mới | Handlers nhận request và validate dữ liệu |
| `memofit-api/src/routes/curriculum.route.js` | Tạo mới | Routes /api/v1/curriculum/paths, /stages, /reading-passages kèm Swagger specs |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- **Tầng Dữ Liệu**: GET /api/v1/curriculum/paths, POST /api/v1/curriculum/paths, POST /api/v1/curriculum/stages. Xuất hiện trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

- Đặc tả kỹ thuật FEAT-CURRICULUM-001: endpoint `GET /api/v1/curriculum/paths`, `POST /api/v1/curriculum/paths`; bảng `learning_paths`, `path_stages`, `path_topics`; file chính `memofit-api/src/services/curriculum.service.js`, `memofit-api/src/controllers/curriculum.controller.js` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CURRICULUM-001] [[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/technical-spec|FEAT-CURRICULUM-001 · technical-spec]]).
- Kiểm thử FEAT-CURRICULUM-001: 10 test case `TC-FEAT-CURRICULUM-001-01`…`TC-FEAT-CURRICULUM-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CURRICULUM-001] [[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/test-spec|FEAT-CURRICULUM-001 · test-spec]]).
- Lịch sử FEAT-CURRICULUM-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr/changelog|FEAT-CURRICULUM-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
