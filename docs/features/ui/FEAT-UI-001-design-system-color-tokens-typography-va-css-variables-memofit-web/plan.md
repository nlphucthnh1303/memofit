---
id: features-ui-feat-ui-001-design-system-color-tokens-typography-va-css-variables-memofit-web-plan
layer: 2-spoke
keywords: ["FEAT-UI-001", "TASK-UI-01", "memofit-web", "system_configurations", "design", "system", "color", "tokens", "typography", "css", "variables", "memofit", "web"]
related_code: ["memofit-web/src/styles/tokens.css", "memofit-web/src/index.css", "memofit-web/src/components/theme/ThemeProvider.tsx"]
ai_links:
  - target: "[[features/ui/FEAT-UI-001-design-system-color-tokens-typography-va-css-variables-memofit-web/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-001"
  - target: "[[features/ui/FEAT-UI-001-design-system-color-tokens-typography-va-css-variables-memofit-web/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-001"
---

# Implementation Plan: [FEAT-UI-001] - Design System Color Tokens Typography va CSS Variables memofit-web

- **Mã tính năng**: `FEAT-UI-001`
- **Task ID**: `TASK-UI-01`
- **Mục tiêu tính năng**: Design System Color Tokens Typography va CSS Variables memofit-web
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Thiết lập nền tảng Design System toàn diện cho React/Tailwind v4: bảng màu HSL tinh tế (Slate/Zinc/Emerald), font typography scale (Inter/Geist), dark/light mode tokens.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
- **Backend Pattern**: N/A (Frontend UI)
- **Frontend Pattern**: Design Token Architecture, CSS Variables Injection, Strict Color Hierarchy
- **Lý do lựa chọn & Cách áp dụng**: Đảm bảo tính đồng bộ thị giác tuyệt đối theo phong cách Linear/Apple tối giản, không dùng màu thô, hỗ trợ chuyển theme mượt mà.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-web`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/styles/tokens.css` | Tạo mới | Định nghĩa toàn bộ CSS Variables: colors, shadows, radii, font-scale |
| `memofit-web/src/index.css` | Sửa đổi | Tích hợp Tailwind CSS v4 @theme configuration |
| `memofit-web/src/components/theme/ThemeProvider.tsx` | Tạo mới | Context & Hook quản lý Dark/Light theme đồng bộ localStorage |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables
- **Tầng Dữ Liệu**: Không gọi API. Hoàn toàn hoạt động trên CSS variables, Tailwind tokens và client theme state.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-001 Design System Color Tokens Typography va CSS Variables

- Đặc tả kỹ thuật FEAT-UI-001: bảng `system_configurations`; file chính `memofit-web/src/styles/tokens.css`, `memofit-web/src/index.css` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-001] [[features/ui/FEAT-UI-001-design-system-color-tokens-typography-va-css-variables-memofit-web/technical-spec|FEAT-UI-001 · technical-spec]]).
- Kiểm thử FEAT-UI-001: 10 test case `TC-FEAT-UI-001-01`…`TC-FEAT-UI-001-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-001] [[features/ui/FEAT-UI-001-design-system-color-tokens-typography-va-css-variables-memofit-web/test-spec|FEAT-UI-001 · test-spec]]).
- Lịch sử FEAT-UI-001: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ui/FEAT-UI-001-design-system-color-tokens-typography-va-css-variables-memofit-web/changelog|FEAT-UI-001 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
