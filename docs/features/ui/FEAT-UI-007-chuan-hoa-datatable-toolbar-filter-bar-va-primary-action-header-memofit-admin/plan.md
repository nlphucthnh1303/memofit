---
id: features-ui-feat-ui-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin-plan
layer: 2-spoke
keywords: ["FEAT-UI-007", "TASK-UI-07", "memofit-admin", "system_configurations", "users", "chuan", "hoa", "datatable", "toolbar", "filter", "bar", "primary", "action", "header", "memofit", "admin"]
related_code: ["memofit-admin/src/app/shared/components/page-header/page-header.component.ts", "memofit-admin/src/app/shared/components/page-header/page-header.component.html", "memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.ts", "memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.html"]
ai_links:
  - target: "[[features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-007"
  - target: "[[features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-007"
---

# Implementation Plan: [FEAT-UI-007] - Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin

- **Mã tính năng**: `FEAT-UI-007`
- **Task ID**: `TASK-UI-07`
- **Mục tiêu tính năng**: Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả
> - Quy tắc liên quan: Không có BR trực tiếp; liên quan BR-ADM-08 (nút chính đầu trang)
> - Chênh lệch với đặc tả: Không
> - Sai lệch với code: `PageHeaderComponent` có nút chính và nút phụ nhưng không có breadcrumbs (memofit-admin/src/app/shared/components/page-header/page-header.component.ts:12-26); `DataToolbarComponent` chỉ được dùng ở màn roles và global-configs, các màn vocabulary, paths, question-bank, collection tự viết toolbar riêng; phân trang không thuộc toolbar; ở Ngân hàng câu hỏi nút chính đầu trang là "Duyệt tất cả câu chờ" (question-bank.html:9-12); technical-spec mục 2 là mẫu sinh tự động; changelog ghi build 100% chưa có bằng chứng chạy
> - Điểm chờ chốt: Không

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Triển khai quy chuẩn bất biến cho mọi bảng dữ liệu CMS: Nút Tạo mới luôn nằm trên Header điều hướng; Toolbar chuẩn hóa ô tìm kiếm, badge số điều kiện lọc, nút Clear Filters và phân trang.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- **Backend Pattern**: N/A (Frontend Admin)
- **Frontend Pattern**: Filter Bar Standardization Pattern, Header Action Layout Pattern, Angular Signals
- **Lý do lựa chọn & Cách áp dụng**: Tuân thủ 100% quy chuẩn UI Filter & Toolbar Rules của hệ thống, mang lại trải nghiệm nhất quán trên tất cả màn hình CMS (Users, Vocab, Orders, Paths).

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-admin`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/shared/components/page-header/page-header.component.ts` | Tạo mới | Header điều hướng chuẩn: Tiêu đề trang, Breadcrumbs và Nút hành động chính |
| `memofit-admin/src/app/shared/components/page-header/page-header.component.html` | Tạo mới | Template header cố định nút Thêm mới ở góc trên bên phải |
| `memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.ts` | Tạo mới | Toolbar lọc chuẩn: Searchbox, Filter Chip Menu, Reset Filters button |
| `memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.html` | Tạo mới | UI thanh công cụ bảng gọn gàng, không lấn chiếm nút hành động |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- **Tầng Dữ Liệu**: Component dùng chung cho mọi trang quản trị. Gửi events (searchChange, filterChange, primaryAction).
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary

- Đặc tả kỹ thuật FEAT-UI-007: bảng `system_configurations`, `users`; file chính `memofit-admin/src/app/shared/components/page-header/page-header.component.ts`, `memofit-admin/src/app/shared/components/page-header/page-header.component.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-007] [[features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/technical-spec|FEAT-UI-007 · technical-spec]]).
- Kiểm thử FEAT-UI-007: 10 test case `TC-FEAT-UI-007-01`…`TC-FEAT-UI-007-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-007] [[features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/test-spec|FEAT-UI-007 · test-spec]]).
- Lịch sử FEAT-UI-007: trạng thái `Planned`, cập nhật gần nhất 2026-11-15 ([AUTO-SKIP] [[features/ui/FEAT-UI-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin/changelog|FEAT-UI-007 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
