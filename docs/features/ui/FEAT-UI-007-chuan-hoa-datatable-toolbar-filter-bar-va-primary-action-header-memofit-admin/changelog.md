---
id: features-ui-feat-ui-007-chuan-hoa-datatable-toolbar-filter-bar-va-primary-action-header-memofit-admin-changelog
layer: 3-leaf
keywords: ["FEAT-UI-007", "TASK-UI-07", "memofit-admin", "system_configurations", "users", "chuan", "hoa", "datatable", "toolbar", "filter", "bar", "primary", "action", "header", "memofit", "admin"]
related_code: ["memofit-admin/src/app/shared/components/page-header/page-header.component.ts", "memofit-admin/src/app/shared/components/page-header/page-header.component.html", "memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.ts", "memofit-admin/src/app/shared/components/data-toolbar/data-toolbar.component.html"]
ai_links: []
---

# Changelog: [FEAT-UI-007] - Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin

## [2026-11-09] Khởi Tạo Kế Hoạch Tính Năng UI (Planned) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary
- Cấp phát mã định danh duy nhất: `FEAT-UI-007` (Task ID: `TASK-UI-07`).
- Phân rã kiến trúc UI theo chuẩn `design-taste-frontend` và Strict UI Guardrails.
- Xác định các tiêu chuẩn thẩm mỹ:
  - Bảng màu & Typography phong cách Linear/Apple tối giản.
  - No Unsolicited helperText & Clean Form Labels.
  - Toolbar & Filter Bar chuẩn hóa, Primary Action nằm trên Header.
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.

## [2026-11-15] Triển Khai Hoàn Tất (Completed) · FEAT-UI-007 Chuan Hoa DataTable Toolbar Filter Bar va Primary Action Header memofit-admin
- Triển khai `PageHeaderComponent` (`page-header.component.ts`, `.html`) định vị nút Tạo mới / Thêm mới cố định trên Header điều hướng, hỗ trợ title, subtitle, icon và trạng thái disabled.
- Triển khai `DataToolbarComponent` (`data-toolbar.component.ts`, `.html`) chuẩn hóa thanh công cụ cho DataTable: ô tìm kiếm từ khóa, nút bộ lọc kèm badge đếm điều kiện lọc, nút Clear Filters và menu tùy biến ẩn/hiện cột.
- Tuân thủ 100% Core Rules và UI Filter Rules.
- Xác nhận kiểm thử build Angular đạt 100%.
