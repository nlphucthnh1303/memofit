---
id: features-curriculum-feat-curriculum-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02-plan
layer: 2-spoke
keywords: ["FEAT-CURRICULUM-003", "TASK-P2-03", "memofit-admin", "system_configurations", "/api/v1/curriculum/units/:unitId", "giao", "dien", "quan", "tri", "chang", "hoc", "units", "noi", "dung", "bai", "doc", "adm", "path"]
related_code: ["memofit-admin/src/app/components/curriculum/stages/stages.ts", "memofit-admin/src/app/components/curriculum/stages/stages.html"]
ai_links:
  - target: "[[features/curriculum/FEAT-CURRICULUM-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-CURRICULUM-003"
  - target: "[[features/curriculum/FEAT-CURRICULUM-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-CURRICULUM-003"
---

# Implementation Plan: [FEAT-CURRICULUM-003] - Giao dien Quan tri Chang hoc Units va Noi dung Bai doc ADM-PATH-02

- **Mã tính năng**: `FEAT-CURRICULUM-003`
- **Task ID**: `TASK-P2-03`
- **Mục tiêu tính năng**: Giao dien Quan tri Chang hoc Units va Noi dung Bai doc ADM-PATH-02
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-RDG-02, BR-RDG-03 (kho bài đọc dùng chung)
> - Chênh lệch với đặc tả: "Ải học" thuộc OQ-19; admin gắn nhãn "Ải & Bài Đọc (Legacy)" (`memofit-admin/src/app/components/sidebar/sidebar.ts:125`). Riêng kho `reading_passages` vẫn được câu hỏi Reading Part 6/7 dùng qua `questions.passage_id`, cần tách quyết định khi gỡ ải học.
> - Sai lệch với code: component thật `components/curriculum/stages/stages.ts|html`, không có `stage-editor.component.*` (đã sửa); sắp xếp bằng ô số `order_index` (`stages.ts:39`), không có kéo thả. Endpoint thật `/api/v1/curriculum/stages`, `/api/v1/curriculum/reading-passages`; không có `/admin/stages`. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-19 (FEAT-TOEIC-001 Q4)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Quản trị chặng học Units: gán bộ từ vựng, gắn bài đọc hiểu B1 và sắp xếp thứ tự chặng học.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Drag-and-Drop Reorder Pattern, Form Stepper, Angular Signals
- **Lý do lựa chọn & Cách áp dụng**: Cho phép biên tập viên dễ dàng sắp xếp thứ tự các Unit trên lộ trình trực quan.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
Triển khai chức năng `Giao dien Quan tri Chang hoc Units va Noi dung Bai doc ADM-PATH-02` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/curriculum/stages/stages.ts` | Tạo mới | Biên tập thông tin Unit và bài đọc kèm theo |
| `memofit-admin/src/app/components/curriculum/stages/stages.html` | Tạo mới | Form nhập liệu Unit chuẩn UI Guardrails |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va
- **Tầng Dữ Liệu**: Kết nối API /api/v1/curriculum/stages và /api/v1/curriculum/reading-passages. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-CURRICULUM-003 Giao dien Quan tri Chang hoc Units va

- Đặc tả kỹ thuật FEAT-CURRICULUM-003: endpoint `POST /api/v1/curriculum/stages`, `PUT /api/v1/curriculum/stages/:id`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/curriculum/stages/stages.ts`, `memofit-admin/src/app/components/curriculum/stages/stages.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-CURRICULUM-003] [[features/curriculum/FEAT-CURRICULUM-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02/technical-spec|FEAT-CURRICULUM-003 · technical-spec]]).
- Kiểm thử FEAT-CURRICULUM-003: 10 test case `TC-FEAT-CURRICULUM-003-01`…`TC-FEAT-CURRICULUM-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-CURRICULUM-003] [[features/curriculum/FEAT-CURRICULUM-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02/test-spec|FEAT-CURRICULUM-003 · test-spec]]).
- Lịch sử FEAT-CURRICULUM-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/curriculum/FEAT-CURRICULUM-003-giao-dien-quan-tri-chang-hoc-units-va-noi-dung-bai-doc-adm-path-02/changelog|FEAT-CURRICULUM-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
