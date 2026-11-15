---
id: features-uiadm-feat-uiadm-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-007", "TASK-UIADM-07", "memofit-admin", "system_configurations", "/api/v1/admin/vocabularies", "/api/v1/admin/vocabularies/:id..", "/api/v1/vocabularies", "/api/v1/dashboard/admin-summary", "modal", "them", "chinh", "sua", "vung", "vocabulary", "form", "dialog"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.ts", "memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-007"
  - target: "[[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-007"
---

# Implementation Plan: [FEAT-UIADM-007] - Modal Them Chinh Sua Tu Vung Vocabulary Form Dialog

- **Mã tính năng**: `FEAT-UIADM-007`
- **Task ID**: `TASK-UIADM-07`
- **Mục tiêu tính năng**: Modal Them Chinh Sua Tu Vung Vocabulary Form Dialog
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Form thêm/sửa từ vựng: Từ, Phiên âm IPA, Loại từ, Nghĩa tiếng Việt, Audio phát âm, Ví dụ câu thực tế, Collocations; Clean Form Labels.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- **Frontend Pattern**: Material Dialog Form, Audio Preview Component, Reactive Form Validation
- **Lý do lựa chọn & Cách áp dụng**: Đảm bảo dữ liệu từ vựng chuẩn ngữ âm học và ngữ nghĩa trước khi lưu vào DB.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
Xây dựng giao diện thực tế hoàn chỉnh cho `Modal Them Chinh Sua Tu Vung Vocabulary Form Dialog` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Không ghi chú (Bắt buộc) trên label, icon nghe thử audio nằm cạnh trường Audio URL..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- Tương tác với State Management: POST /api/v1/admin/vocabularies và PUT /api/v1/admin/vocabularies/:id..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.ts` | Tạo mới | Dialog thêm/sửa từ vựng |
| `memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.html` | Tạo mới | Template form sạch sẽ, No helperText |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- **Tầng Trình Diễn**: Không ghi chú (Bắt buộc) trên label, icon nghe thử audio nằm cạnh trường Audio URL..
- **Tầng Logic & State**: POST /api/v1/admin/vocabularies và PUT /api/v1/admin/vocabularies/:id..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form

- Đặc tả kỹ thuật FEAT-UIADM-007: endpoint `POST /api/v1/admin/vocabularies`, `PUT /api/v1/admin/vocabularies/:id..`; bảng `system_configurations`; file chính `memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.ts`, `memofit-admin/src/app/components/vocabulary/vocabulary-dialog.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-007] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/technical-spec|FEAT-UIADM-007 · technical-spec]]).
- Kiểm thử FEAT-UIADM-007: 10 test case `TC-FEAT-UIADM-007-01`…`TC-FEAT-UIADM-007-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-007] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/test-spec|FEAT-UIADM-007 · test-spec]]).
- Lịch sử FEAT-UIADM-007: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/changelog|FEAT-UIADM-007 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
