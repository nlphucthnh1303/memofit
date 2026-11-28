---
id: features-uiadm-feat-uiadm-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-009", "TASK-UIADM-09", "memofit-admin", "system_configurations", "vocabularies", "/api/v1/admin/vocabularies/batch", "/api/v1/vocabularies/bulk-import", "/api/v1/dashboard/admin-summary", "man", "hinh", "nhap", "hang", "loat", "vung", "excel", "json", "bulk", "import", "wizard"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html", "memofit-admin/src/app/services/vocabularies.service.ts", "memofit-admin/src/app/models/vocabulary-import.model.ts"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-009"
  - target: "[[features/uiadm/FEAT-UIADM-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-009"
---

# Implementation Plan: [FEAT-UIADM-009] - Man Hinh Nhap Hang Loat Tu Vung Excel JSON Bulk Import Wizard

- **Mã tính năng**: `FEAT-UIADM-009`
- **Task ID**: `TASK-UIADM-09`
- **Mục tiêu tính năng**: Man Hinh Nhap Hang Loat Tu Vung Excel JSON Bulk Import Wizard
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-02
> - Chênh lệch với đặc tả: Không (mẫu nhập chưa có cột audio phát âm, collocation)
> - Sai lệch với code: không có `bulk-import-wizard.component.ts`; wizard là modal 3 bước trong `components/vocabulary/vocabulary.html:104-255` (vocabulary.ts:252-354); chỉ nhận `.xlsx/.xls`, không nhận JSON (vocabulary.html:142); đọc và kiểm lỗi từng dòng ở server, không ở trình duyệt: `GET /api/vocabularies/import/template`, `POST /api/vocabularies/import/preview` (multipart, tối đa 5 MB), `POST /api/vocabularies/import/confirm` (memofit-api/src/routes/vocabularies.route.js:21-22, 60-62); không có `/api/v1/admin/vocabularies/batch`, `/bulk-import`; dòng nhập không có audio/collocation (memofit-admin/src/app/models/vocabulary-import.model.ts); vai trò `LEARNER / USER` sai
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Wizard nhập hàng loạt từ file Excel/JSON: Kéo thả file, xem trước 10 dòng đầu, kiểm tra lỗi định dạng từng dòng và hiển thị cảnh báo đỏ, nút Xác nhận nhập.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
- **Frontend Pattern**: Multi-Step Import Wizard, File Dropzone Component, In-Browser Spreadsheet Parser
- **Lý do lựa chọn & Cách áp dụng**: Kiểm tra lỗi dữ liệu client-side trước khi đẩy lên server để tránh làm nghẽn DB.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
Xây dựng giao diện thực tế hoàn chỉnh cho `Man Hinh Nhap Hang Loat Tu Vung Excel JSON Bulk Import Wizard` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Dòng lỗi được tô màu đỏ nhẹ kèm thông báo cụ thể (ví dụ: 'Dòng 14 thiếu IPA')..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
- Tương tác với State Management: `GET /api/vocabularies/import/template` -> `POST /api/vocabularies/import/preview` (file Excel) -> `POST /api/vocabularies/import/confirm` (collection_id, user_id, các dòng hợp lệ).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/vocabulary/vocabulary.ts` | Hiện có | Các bước tải mẫu, xem trước, bỏ dòng lỗi, xác nhận nhập |
| `memofit-admin/src/app/components/vocabulary/vocabulary.html` | Hiện có | Modal nhập file Excel (dòng 104-255) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel
- **Tầng Trình Diễn**: Dòng lỗi được tô màu đỏ nhẹ kèm thông báo cụ thể (ví dụ: 'Dòng 14 thiếu IPA')..
- **Tầng Logic & State**: `GET /api/vocabularies/import/template` -> `POST /api/vocabularies/import/preview` (file Excel) -> `POST /api/vocabularies/import/confirm` (collection_id, user_id, các dòng hợp lệ).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-009 Man Hinh Nhap Hang Loat Tu Vung Excel

- Đặc tả kỹ thuật FEAT-UIADM-009: endpoint `GET /api/vocabularies/import/template`, `POST /api/vocabularies/import/preview`, `POST /api/vocabularies/import/confirm`; bảng `vocabularies`; file chính `memofit-admin/src/app/components/vocabulary/vocabulary.ts`, `memofit-admin/src/app/components/vocabulary/vocabulary.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-009] [[features/uiadm/FEAT-UIADM-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard/technical-spec|FEAT-UIADM-009 · technical-spec]]).
- Kiểm thử FEAT-UIADM-009: 10 test case `TC-FEAT-UIADM-009-01`…`TC-FEAT-UIADM-009-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-009] [[features/uiadm/FEAT-UIADM-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard/test-spec|FEAT-UIADM-009 · test-spec]]).
- Lịch sử FEAT-UIADM-009: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-009-man-hinh-nhap-hang-loat-tu-vung-excel-json-bulk-import-wizard/changelog|FEAT-UIADM-009 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
