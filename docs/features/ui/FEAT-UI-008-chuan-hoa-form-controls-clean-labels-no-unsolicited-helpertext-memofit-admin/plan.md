---
id: features-ui-feat-ui-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin-plan
layer: 2-spoke
keywords: ["FEAT-UI-008", "TASK-UI-08", "memofit-admin", "system_configurations", "chuan", "hoa", "form", "controls", "clean", "labels", "unsolicited", "helpertext", "memofit", "admin"]
related_code: ["memofit-admin/src/app/shared/components/form-field/form-field.component.ts", "memofit-admin/src/app/shared/components/form-field/form-field.component.html", "memofit-admin/src/app/shared/validators/custom-validators.ts"]
ai_links:
  - target: "[[features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-008"
  - target: "[[features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-008"
---

# Implementation Plan: [FEAT-UI-008] - Chuan Hoa Form Controls Clean Labels No Unsolicited helperText memofit-admin

- **Mã tính năng**: `FEAT-UI-008`
- **Task ID**: `TASK-UI-08`
- **Mục tiêu tính năng**: Chuan Hoa Form Controls Clean Labels No Unsolicited helperText memofit-admin
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: Không có BR trực tiếp
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: `FormFieldComponent` chỉ được dùng ở màn roles và global-configs; `CustomValidators` (memofit-admin/src/app/shared/validators/custom-validators.ts) không được dùng ở đâu; nhiều form khác vẫn viết nhãn tay và có chú thích trong nhãn, ví dụ "Bài đọc liên kết (tùy chọn)" (memofit-admin/src/app/components/curriculum/stages/stages.html:124), "Từ vựng (Word)" (memofit-admin/src/app/components/vocabulary/vocabulary.html:270); technical-spec mục 2 là mẫu sinh tự động; changelog ghi build 100% chưa có bằng chứng chạy
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Chuẩn hóa toàn bộ Reactive Forms trên Admin: Nhãn Form sạch sẽ (không chứa chú thích (Nội dung) hay icon trang trí), tuyệt đối cấm helperText thừa, validation error chỉ hiển thị khi field dirty.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Clean Form Architecture, Strict UI Form Guardrails, Reactive Form Control Wrapper
- **Lý do lựa chọn & Cách áp dụng**: Tuân thủ 100% UI Form Rules: form tối giản, trực quan, không rườm rà gây nhiễu thị giác quản trị viên.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-admin`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/shared/components/form-field/form-field.component.ts` | Tạo mới | Wrapper chuẩn hóa nhãn trường, ô nhập và thông báo lỗi |
| `memofit-admin/src/app/shared/components/form-field/form-field.component.html` | Tạo mới | Template sạch: Label chuẩn, cấm thẻ helperText thừa thãi |
| `memofit-admin/src/app/shared/validators/custom-validators.ts` | Tạo mới | Bộ validators chuẩn (email, phone, currency, non-empty) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited
- **Tầng Dữ Liệu**: Thư viện form controls Angular dùng chung.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-008 Chuan Hoa Form Controls Clean Labels No Unsolicited

- Đặc tả kỹ thuật FEAT-UI-008: bảng `system_configurations`; file chính `memofit-admin/src/app/shared/components/form-field/form-field.component.ts`, `memofit-admin/src/app/shared/components/form-field/form-field.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-008] [[features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/technical-spec|FEAT-UI-008 · technical-spec]]).
- Kiểm thử FEAT-UI-008: 10 test case `TC-FEAT-UI-008-01`…`TC-FEAT-UI-008-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-008] [[features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/test-spec|FEAT-UI-008 · test-spec]]).
- Lịch sử FEAT-UI-008: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/ui/FEAT-UI-008-chuan-hoa-form-controls-clean-labels-no-unsolicited-helpertext-memofit-admin/changelog|FEAT-UI-008 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
