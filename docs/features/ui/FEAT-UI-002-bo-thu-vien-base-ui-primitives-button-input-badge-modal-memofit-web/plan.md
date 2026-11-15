---
id: features-ui-feat-ui-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web-plan
layer: 2-spoke
keywords: ["FEAT-UI-002", "TASK-UI-02", "memofit-web", "system_configurations", "thu", "vien", "base", "primitives", "button", "input", "badge", "modal", "memofit", "web"]
related_code: ["memofit-web/src/components/ui/Button.tsx", "memofit-web/src/components/ui/Input.tsx", "memofit-web/src/components/ui/Modal.tsx", "memofit-web/src/components/ui/Badge.tsx", "memofit-web/src/components/ui/Tooltip.tsx"]
ai_links:
  - target: "[[features/ui/FEAT-UI-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-002"
  - target: "[[features/ui/FEAT-UI-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-002"
---

# Implementation Plan: [FEAT-UI-002] - Bo Thu Vien Base UI Primitives Button Input Badge Modal memofit-web

- **Mã tính năng**: `FEAT-UI-002`
- **Task ID**: `TASK-UI-02`
- **Mục tiêu tính năng**: Bo Thu Vien Base UI Primitives Button Input Badge Modal memofit-web
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Xây dựng các thành phần giao diện nguyên tử (Atomic Primitives): Button (Primary, Outline, Ghost), Input (Clean labels, No unsolicited helperText), Modal Dialog, Tooltip, Badge.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
- **Backend Pattern**: N/A (Frontend UI)
- **Frontend Pattern**: Presentational-Container Pattern, Compound Component Pattern, Headless UI / Radix primitives
- **Lý do lựa chọn & Cách áp dụng**: Tuân thủ nghiêm ngặt Strict UI Guardrails: cấm tự ý thêm helperText, cấm icon rườm rà trên label, hiệu ứng click & focus chuẩn accessible.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-web`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/components/ui/Button.tsx` | Tạo mới | Button component hỗ trợ variant: solid, outline, ghost; sizes: sm, md, lg |
| `memofit-web/src/components/ui/Input.tsx` | Tạo mới | Clean Input field: cấm helperText mặc định, focus ring thanh lịch |
| `memofit-web/src/components/ui/Modal.tsx` | Tạo mới | Dialog compound component (Modal.Header, Modal.Body, Modal.Footer) |
| `memofit-web/src/components/ui/Badge.tsx` | Tạo mới | Status badge: active, pending, expired, pro |
| `memofit-web/src/components/ui/Tooltip.tsx` | Tạo mới | Popover tooltip nhỏ gọn định vị tự động |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input
- **Tầng Dữ Liệu**: Thư viện component UI dùng chung, nhận props chuẩn TypeScript.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-002 Bo Thu Vien Base UI Primitives Button Input

- Đặc tả kỹ thuật FEAT-UI-002: bảng `system_configurations`; file chính `memofit-web/src/components/ui/Button.tsx`, `memofit-web/src/components/ui/Input.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-002] [[features/ui/FEAT-UI-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web/technical-spec|FEAT-UI-002 · technical-spec]]).
- Kiểm thử FEAT-UI-002: 10 test case `TC-FEAT-UI-002-01`…`TC-FEAT-UI-002-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-002] [[features/ui/FEAT-UI-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web/test-spec|FEAT-UI-002 · test-spec]]).
- Lịch sử FEAT-UI-002: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ui/FEAT-UI-002-bo-thu-vien-base-ui-primitives-button-input-badge-modal-memofit-web/changelog|FEAT-UI-002 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
