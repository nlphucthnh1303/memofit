---
id: features-uiadm-feat-uiadm-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-007", "TASK-UIADM-07", "memofit-admin", "system_configurations", "/api/v1/admin/vocabularies", "/api/v1/admin/vocabularies/:id..", "/api/v1/vocabularies", "/api/v1/dashboard/admin-summary", "modal", "them", "chinh", "sua", "vung", "vocabulary", "form", "dialog"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html", "memofit-admin/src/app/models/vocabularies.model.ts"]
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

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: BR-ADM-02, BR-FND-01
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: không có `vocabulary-dialog.component.ts`; form là modal trong `components/vocabulary/vocabulary.html`, chỉ gồm từ, IPA, loại từ (4 giá trị), bộ sưu tập, ảnh, nghĩa, câu ví dụ (vocabulary.ts:155-165); KHÔNG có audio phát âm, nút nghe thử, collocations, nghĩa câu ví dụ dù bảng có cột `audio_url`, `collocations`, `example_meaning` (memofit-api/prisma/schema.prisma:340-352), nên chưa đạt BR-ADM-02/BR-FND-01; API thật `POST /api/vocabularies`, `PUT /api/vocabularies/:id` (STAFF_CONTENT, memofit-api/src/routes/vocabularies.route.js:68, 72); vai trò `LEARNER / USER` sai
> - Điểm chờ chốt: Không (nguồn audio phát âm chưa chốt, xem báo cáo rà soát)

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
- Tương tác với State Management: `POST /api/vocabularies` và `PUT /api/vocabularies/:id` (word, ipa, pos, collection_id, image_url, meaning, example_sentence).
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
| `memofit-admin/src/app/components/vocabulary/vocabulary.ts` | Hiện có | `vocabularyForm`, `onSubmitVocabularyForm` (thêm/sửa từ) |
| `memofit-admin/src/app/components/vocabulary/vocabulary.html` | Hiện có | Modal thêm/sửa từ vựng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form
- **Tầng Trình Diễn**: Không ghi chú (Bắt buộc) trên label, icon nghe thử audio nằm cạnh trường Audio URL..
- **Tầng Logic & State**: `POST /api/vocabularies` và `PUT /api/vocabularies/:id` (word, ipa, pos, collection_id, image_url, meaning, example_sentence).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-007 Modal Them Chinh Sua Tu Vung Vocabulary Form

- Đặc tả kỹ thuật FEAT-UIADM-007: endpoint `POST /api/vocabularies`, `PUT /api/vocabularies/:id`; bảng `vocabularies`; file chính `memofit-admin/src/app/components/vocabulary/vocabulary.ts`, `memofit-admin/src/app/components/vocabulary/vocabulary.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-007] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/technical-spec|FEAT-UIADM-007 · technical-spec]]).
- Kiểm thử FEAT-UIADM-007: 10 test case `TC-FEAT-UIADM-007-01`…`TC-FEAT-UIADM-007-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-007] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/test-spec|FEAT-UIADM-007 · test-spec]]).
- Lịch sử FEAT-UIADM-007: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-007-modal-them-chinh-sua-tu-vung-vocabulary-form-dialog/changelog|FEAT-UIADM-007 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
