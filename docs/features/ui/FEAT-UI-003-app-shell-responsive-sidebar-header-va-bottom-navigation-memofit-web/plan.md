---
id: features-ui-feat-ui-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web-plan
layer: 2-spoke
keywords: ["FEAT-UI-003", "TASK-UI-03", "memofit-web", "system_configurations", "app", "shell", "responsive", "sidebar", "header", "bottom", "navigation", "memofit", "web"]
related_code: ["memofit-web/src/components/layout/AppShell.tsx", "memofit-web/src/components/layout/Sidebar.tsx", "memofit-web/src/components/layout/Header.tsx", "memofit-web/src/components/layout/BottomNav.tsx"]
ai_links:
  - target: "[[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-003"
  - target: "[[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-003"
---

# Implementation Plan: [FEAT-UI-003] - App Shell Responsive Sidebar Header va Bottom Navigation memofit-web

- **Mã tính năng**: `FEAT-UI-003`
- **Task ID**: `TASK-UI-03`
- **Mục tiêu tính năng**: App Shell Responsive Sidebar Header va Bottom Navigation memofit-web
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Khung layout toàn cục cho học viên: Sidebar cố định thu gọn (Desktop), Header hiển thị Streak & Avatar, Bottom Navigation Bar (Mobile), Responsive breakpoint chuẩn.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
- **Backend Pattern**: N/A (Frontend Layout)
- **Frontend Pattern**: Layout Shell Pattern, Responsive Breakpoint Grid, Sticky Header
- **Lý do lựa chọn & Cách áp dụng**: Đảm bảo trải nghiệm liền mạch trên cả Desktop (Sidebar bên trái) và Mobile (Bottom Navigation), không bị che khuất nội dung.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-web`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/components/layout/AppShell.tsx` | Tạo mới | Khung layout chính chứa Sidebar, Header và Content outlet |
| `memofit-web/src/components/layout/Sidebar.tsx` | Tạo mới | Thanh điều hướng Desktop: Roadmap, Review SRS, Notebook, Profile |
| `memofit-web/src/components/layout/Header.tsx` | Tạo mới | Header hiển thị Streak Flame count, Cờ gói PRO và Avatar menu |
| `memofit-web/src/components/layout/BottomNav.tsx` | Tạo mới | Thanh điều hướng đáy màn hình hiển thị trên Mobile (< 768px) |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation
- **Tầng Dữ Liệu**: Hiển thị dữ liệu từ authStore và streakStore. Không mock.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-003 App Shell Responsive Sidebar Header va Bottom Navigation

- Đặc tả kỹ thuật FEAT-UI-003: bảng `system_configurations`; file chính `memofit-web/src/components/layout/AppShell.tsx`, `memofit-web/src/components/layout/Sidebar.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-003] [[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/technical-spec|FEAT-UI-003 · technical-spec]]).
- Kiểm thử FEAT-UI-003: 10 test case `TC-FEAT-UI-003-01`…`TC-FEAT-UI-003-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-003] [[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/test-spec|FEAT-UI-003 · test-spec]]).
- Lịch sử FEAT-UI-003: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ui/FEAT-UI-003-app-shell-responsive-sidebar-header-va-bottom-navigation-memofit-web/changelog|FEAT-UI-003 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
