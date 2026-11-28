---
id: features-vocabulary-feat-vocabulary-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02-plan
layer: 2-spoke
keywords: ["FEAT-VOCABULARY-003", "TASK-P2-06", "memofit-admin", "system_configurations", "vocabularies", "/api/v1/vocabularies/batch", "/api/v1/vocabularies/bulk-import", "/api/v1/vocabularies", "chuc", "nang", "nhap", "vung", "hang", "loat", "qua", "excel", "json", "adm", "voc"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html"]
ai_links:
  - target: "[[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-003"
  - target: "[[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-VOCABULARY-003"
---

# Implementation Plan: [FEAT-VOCABULARY-003] - Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02

- **Mã tính năng**: `FEAT-VOCABULARY-003`
- **Task ID**: `TASK-P2-06`
- **Mục tiêu tính năng**: Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-02, BR-FND-01
> - Chênh lệch với đặc tả: Không trái BR. Mẫu nhập chỉ có word, pos, ipa, meaning, example_sentence, example_meaning; thiếu audio và collocation mà BR-ADM-02, BR-FND-01 yêu cầu quản lý.
> - Sai lệch với code: chỉ nhập Excel `.xlsx/.xls`, không có JSON (`memofit-admin/src/app/components/vocabulary/vocabulary.html:142`); file được parse ở server bằng ExcelJS (`memofit-api/src/controllers/vocabularies.controller.js:429-479`), không parse phía client. Endpoint thật `GET /api/v1/vocabularies/import/template`, `POST /import/preview` (multipart, giới hạn cứng 5 MB), `POST /import/confirm` (`vocabularies.route.js:21,60-62`); không có `/vocabularies/batch`, `/bulk-import` (đã sửa). UI nhập là modal 3 bước trong `components/vocabulary/vocabulary.ts`, không có `vocabulary-import.component.*`. Confirm không bọc transaction, bỏ qua từ trùng im lặng (`vocabularies.controller.js:501-503`) và tạo `user_vocabulary_progress` cho `user_id` gửi lên, tức tài khoản admin đang nhập (`:545`; `vocabulary.ts:338-342`). `MAX_FILE_SIZE_MB` trong `.env.example` không được dùng. DTO, JSON mẫu và định dạng lỗi RFC 7807 trong technical-spec là mẫu chung, không khớp code (lỗi thật: `{success:false,error:{code,message}}`, `memofit-api/src/utils/apiResponse.js:27-40`).
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Parser file Excel/JSON nạp hàng trăm từ vựng cùng lúc: validate cấu trúc cột, thông báo lỗi từng dòng và gửi batch request.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Batch Processor Pattern, Worker / Streaming Parser Pattern
- **Lý do lựa chọn & Cách áp dụng**: File được gửi lên API, API parse bằng ExcelJS và trả kết quả kiểm tra từng dòng trước khi xác nhận nhập (không parse phía client).

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
Triển khai chức năng `Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02` cho phân hệ `memofit-admin`, đảm bảo tính toàn vẹn nghiệp vụ, loại bỏ các chi tiết thừa thãi (anti-slop), và tuân thủ chặt chẽ định hướng tối giản hiện đại (Linear/Apple aesthetic, Framer Motion) và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Cơ sở dữ liệu**: Tương tác trực tiếp với các bảng liên quan trong PostgreSQL (28 bảng chuẩn hóa 3NF).
3. **API & Giao thức**: RESTful API chuẩn `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong code).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- Khảo sát các consumers/callers phụ thuộc. Đảm bảo dữ liệu chảy thông suốt 6 tầng: Client UI -> BFF -> Middleware -> Controller -> Service -> Database.
- Đảm bảo tính tương thích ngược, không làm gãy vỡ các module khác trong hệ thống.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- Tuyệt đối không dùng Mock Data hay In-Memory Array tạm bợ.
- Toàn bộ tham số cấu hình linh hoạt phải được truy xuất từ biến môi trường `.env` hoặc bảng CSDL `system_configurations`.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Khi gặp lỗi mạng hoặc API timeout, hệ thống phải ném lỗi trung thực để hiển thị Error State kèm nút Thử lại, không tự ý bịa dữ liệu giả lập.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
1. Cập nhật/Kiểm tra cấu trúc DB Prisma và Migrations (nếu có).
2. Xây dựng tầng Logic / Services / Controllers hoặc UI Components theo Design Pattern đã chọn.
3. Tích hợp tài liệu Swagger UI (với API) hoặc gắn kết State Store (với Frontend).
4. Thực thi kiểm toán mã nguồn chống gian lận và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/vocabulary/vocabulary.ts` | Sửa đổi | Modal nhập 3 bước: tải file mẫu, gửi file lên API kiểm tra, xác nhận nhập |
| `memofit-admin/src/app/components/vocabulary/vocabulary.html` | Sửa đổi | UI xem trước danh sách từ hợp lệ/lỗi (chỉ nhận .xlsx, .xls) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- **Tầng Dữ Liệu**: GET /api/v1/vocabularies/import/template, POST /api/v1/vocabularies/import/preview (multipart, file .xlsx tối đa 5 MB), POST /api/v1/vocabularies/import/confirm. Xuất hiện trên Swagger UI.
- **Tầng Nghiệp Vụ**: Áp dụng các Design Patterns tương ứng để đảm bảo Clean Architecture, tính đóng gói và dễ mở rộng.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** (không unsolicited helperText, đồng bộ toolbar và bộ lọc).

---

## Smart Links · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

- Đặc tả kỹ thuật FEAT-VOCABULARY-003: endpoint `POST /api/v1/vocabularies/import/preview`, `POST /api/v1/vocabularies/import/confirm`; bảng `system_configurations`, `vocabularies`; file chính `memofit-admin/src/app/components/vocabulary/vocabulary.ts`, `memofit-admin/src/app/components/vocabulary/vocabulary.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-VOCABULARY-003] [[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/technical-spec|FEAT-VOCABULARY-003 · technical-spec]]).
- Kiểm thử FEAT-VOCABULARY-003: 10 test case `TC-FEAT-VOCABULARY-003-01`…`TC-FEAT-VOCABULARY-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-VOCABULARY-003] [[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/test-spec|FEAT-VOCABULARY-003 · test-spec]]).
- Lịch sử FEAT-VOCABULARY-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/vocabulary/FEAT-VOCABULARY-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02/changelog|FEAT-VOCABULARY-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
