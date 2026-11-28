---
id: features-vocabulary-feat-vocabulary-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01-plan
layer: 2-spoke
keywords: ["FEAT-VOCABULARY-002", "TASK-P2-05", "memofit-admin", "system_configurations", "vocabularies", "/api/v1/vocabularies", "giao", "dien", "quan", "suu", "tap", "vung", "chi", "tiet", "adm", "col", "voc"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html", "memofit-admin/src/app/components/collection/collection.ts"]
ai_links:
  - target: "[[features/vocabulary/FEAT-VOCABULARY-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-002"
  - target: "[[features/vocabulary/FEAT-VOCABULARY-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-VOCABULARY-002"
---

# Implementation Plan: [FEAT-VOCABULARY-002] - Giao dien Quan ly Bo suu tap va Tu dien Tu vung Chi tiet ADM-COL-01 ADM-VOC-01

- **Mã tính năng**: `FEAT-VOCABULARY-002`
- **Task ID**: `TASK-P2-05`
- **Mục tiêu tính năng**: Giao dien Quan ly Bo suu tap va Tu dien Tu vung Chi tiet ADM-COL-01 ADM-VOC-01
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-01, BR-ADM-02, BR-FND-01
> - Chênh lệch với đặc tả: Không trái BR. Thiếu so với đặc tả: quản lý audio phát âm và collocation (BR-ADM-02, BR-FND-01); ẩn/hiện và sắp xếp thứ tự học của chủ đề (BR-ADM-01); kho Cấu trúc ngữ pháp (BR-ADM-02, xem FEAT-TOEIC-013).
> - Sai lệch với code: component thật là `memofit-admin/src/app/components/vocabulary/vocabulary.ts|html` và `components/collection/collection.ts` (đã sửa File Matrix), route `/dashboard/vocabulary`, `/dashboard/vocabulary/:id` (`app.routes.ts:63-64`). Form từ vựng chỉ có word, ipa, pos, collection_id, image_url, meaning, example_sentence (`vocabulary.html:271-314`), không có audio_url, collocations. Không có lọc theo loại từ; bộ sưu tập chỉ tìm kiếm và sắp xếp theo ngày tạo (`collection.ts:90-97`). DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: OQ-05, OQ-18

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Giao diện CMS quản lý từ vựng và bộ sưu tập: xem danh sách phân trang, tìm kiếm, lọc theo loại từ và modal chỉnh sửa.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Presentational-Container Pattern, Angular Material Table, Filter Bar Standardization
- **Lý do lựa chọn & Cách áp dụng**: Thiết kế thanh lọc gọn gàng, nút Tạo mới cố định ở header điều hướng, chuẩn hóa hoàn toàn form nhập liệu.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
Triển khai chức năng `Giao dien Quan ly Bo suu tap va Tu dien Tu vung Chi tiet ADM-COL-01 ADM-VOC-01` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/vocabulary/vocabulary.ts` | Sửa đổi | Quản lý state bảng từ vựng, phân trang và filters |
| `memofit-admin/src/app/components/vocabulary/vocabulary.html` | Sửa đổi | Bảng từ vựng tối giản, không helperText thừa |
| `memofit-admin/src/app/components/collection/collection.ts` | Sửa đổi | Quản lý danh sách các bộ sưu tập từ vựng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va
- **Tầng Dữ Liệu**: Kết nối API /api/v1/vocabularies và /api/v1/collections. Zero Mock Data.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-VOCABULARY-002 Giao dien Quan ly Bo suu tap va

- Đặc tả kỹ thuật FEAT-VOCABULARY-002: endpoint `POST /api/v1/vocabularies`; bảng `system_configurations`, `vocabularies`; file chính `memofit-admin/src/app/components/vocabulary/vocabulary.ts`, `memofit-admin/src/app/components/vocabulary/vocabulary.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-002] [[features/vocabulary/FEAT-VOCABULARY-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01/technical-spec|FEAT-VOCABULARY-002 · technical-spec]]).
- Kiểm thử FEAT-VOCABULARY-002: 10 test case `TC-FEAT-VOCABULARY-002-01`…`TC-FEAT-VOCABULARY-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-VOCABULARY-002] [[features/vocabulary/FEAT-VOCABULARY-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01/test-spec|FEAT-VOCABULARY-002 · test-spec]]).
- Lịch sử FEAT-VOCABULARY-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-002-giao-dien-quan-ly-bo-suu-tap-va-tu-dien-tu-vung-chi-tiet-adm-col-01-adm-voc-01/changelog|FEAT-VOCABULARY-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
