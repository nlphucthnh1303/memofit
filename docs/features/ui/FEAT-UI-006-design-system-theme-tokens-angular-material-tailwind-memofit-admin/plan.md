---
id: features-ui-feat-ui-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin-plan
layer: 2-spoke
keywords: ["FEAT-UI-006", "TASK-UI-06", "memofit-admin", "system_configurations", "design", "system", "theme", "tokens", "angular", "material", "tailwind", "memofit", "admin"]
related_code: ["memofit-admin/src/styles/theme-tokens.css", "memofit-admin/src/styles/ui.css", "memofit-admin/src/styles.css", "memofit-admin/src/app/shared/theme.service.ts"]
ai_links:
  - target: "[[features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-006"
  - target: "[[features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-006"
---

# Implementation Plan: [FEAT-UI-006] - Design System Theme Tokens Angular Material Tailwind memofit-admin

- **Mã tính năng**: `FEAT-UI-006`
- **Task ID**: `TASK-UI-06`
- **Mục tiêu tính năng**: Design System Theme Tokens Angular Material Tailwind memofit-admin
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: Không có BR trực tiếp (nền tảng giao diện admin)
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: token nằm ở `memofit-admin/src/styles/theme-tokens.css` (biến CSS, chỉ có giao diện sáng) và `src/styles/ui.css`, Tailwind v4 nạp tại `memofit-admin/src/styles.css:4`; không có `theme-tokens.scss`, `tailwind.css`, không có theme Angular Material tùy biến; `ThemeService` (memofit-admin/src/app/shared/theme.service.ts) không được inject ở đâu nên không có chế độ tối; không có khóa cấu hình `THEME_DEFAULT_MODE`; technical-spec mục 2 là mẫu sinh tự động; changelog ghi build 100% chưa có bằng chứng chạy
> - Điểm chờ chốt: OQ-20

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Chuẩn hóa Theme quản trị doanh nghiệp: Tích hợp Angular Material Theme tùy chỉnh kết hợp Tailwind CSS v4, bảng màu quản trị sắc nét, typography chuyên nghiệp.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Angular Material Custom Theme, Tailwind Theme Config, Enterprise Admin Typography
- **Lý do lựa chọn & Cách áp dụng**: Mang lại giao diện quản trị sang trọng, hiện đại, loại bỏ hoàn toàn cảm giác thô cứng mặc định của Material UI.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-admin`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/styles/theme-tokens.css` | Hiện có | Biến màu, viền, bo góc (chỉ giao diện sáng) |
| `memofit-admin/src/styles.css` | Hiện có | Nạp Tailwind CSS v4, `@theme`, theme-tokens và ui.css |
| `memofit-admin/src/app/shared/theme.service.ts` | Hiện có | Service sáng/tối, chưa được inject ở đâu |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin
- **Tầng Dữ Liệu**: Theme client-side toàn cục cho cổng quản trị.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-006 Design System Theme Tokens Angular Material Tailwind memofit-admin

- Đặc tả kỹ thuật FEAT-UI-006: bảng `system_configurations`; file chính `memofit-admin/src/styles/theme-tokens.css`, `memofit-admin/src/styles.css` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-006] [[features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/technical-spec|FEAT-UI-006 · technical-spec]]).
- Kiểm thử FEAT-UI-006: 10 test case `TC-FEAT-UI-006-01`…`TC-FEAT-UI-006-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-006] [[features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/test-spec|FEAT-UI-006 · test-spec]]).
- Lịch sử FEAT-UI-006: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/ui/FEAT-UI-006-design-system-theme-tokens-angular-material-tailwind-memofit-admin/changelog|FEAT-UI-006 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
