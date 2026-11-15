---
id: features-ui-feat-ui-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web-plan
layer: 2-spoke
keywords: ["FEAT-UI-005", "TASK-UI-05", "memofit-web", "system_configurations", "feedback", "states", "skeleton", "loading", "emptystate", "erroralert", "toast", "memofit", "web"]
related_code: ["memofit-web/src/components/feedback/Skeleton.tsx", "memofit-web/src/components/feedback/EmptyState.tsx", "memofit-web/src/components/feedback/ErrorAlert.tsx", "memofit-web/src/components/feedback/ToastContainer.tsx"]
ai_links:
  - target: "[[features/ui/FEAT-UI-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UI-005"
  - target: "[[features/ui/FEAT-UI-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UI-005"
---

# Implementation Plan: [FEAT-UI-005] - Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast memofit-web

- **Mã tính năng**: `FEAT-UI-005`
- **Task ID**: `TASK-UI-05`
- **Mục tiêu tính năng**: Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast memofit-web
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bộ trạng thái phản hồi người dùng: Skeleton loading shimmer, Empty State tối giản, Error Alert trung thực kèm nút Thử lại, Toast notification thông báo.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- **Backend Pattern**: N/A (Frontend UI)
- **Frontend Pattern**: State Feedback Pattern, Shimmer Animation, Toast Queue Manager
- **Lý do lựa chọn & Cách áp dụng**: Chống màn hình trắng trơn khi tải dữ liệu, thông báo lỗi trung thực khi API gặp sự cố (chống fake fallback).

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
Thiết lập nền tảng giao diện chuẩn mực cao cấp (Art Direction, Strict UI Guardrails) cho phân hệ `memofit-web`, xóa bỏ thiết kế nghèo nàn (anti-slop), đồng bộ thị giác theo phong cách Linear/Apple tối giản và chuẩn doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn UI Form**: Tuân thủ triệt để **No Unsolicited helperText**, **Clean Form Labels**.
3. **Quy chuẩn UI Filter**: Tuân thủ **Toolbar & Filter Standardization**, nút hành động chính luôn nằm trên Header.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- Là nền tảng giao diện cốt lõi (Core UI Building Blocks) được tiêu thụ bởi tất cả các màn hình chức năng trong dự án.
- Đảm bảo tính mở rộng cao, không phá vỡ giao diện khi tích hợp vào các feature screens.

### Tầng 3: Giả Định Ngầm & Nguyên Nhân Gốc Rễ (Root Cause & Assumptions) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- Tuyệt đối không nhồi nhét icon, viền hay hiệu ứng trang trí thừa thãi.
- Giữ khoảng trắng (whitespace) thoáng đãng, phân cấp typography rõ ràng.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- Cấm chữa cháy đối phó (Zero-Mock, Zero-Hardcode, Zero-Fallback).
- Đảm bảo hiệu năng render tối ưu, chuyển động 60fps không gây giật lag.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
1. Định nghĩa tokens / styles / configuration cốt lõi.
2. Xây dựng các components nguyên tử theo quy chuẩn nghiêm ngặt.
3. Viết kịch bản kiểm thử thẩm định giao diện và trạng thái tương tác.
4. Nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/components/feedback/Skeleton.tsx` | Tạo mới | Shimmer placeholder cho thẻ từ vựng và bài đọc |
| `memofit-web/src/components/feedback/EmptyState.tsx` | Tạo mới | Empty state tối giản: icon minh họa thanh lịch, tiêu đề, nút hành động |
| `memofit-web/src/components/feedback/ErrorAlert.tsx` | Tạo mới | Khung thông báo lỗi trung thực kèm nút 'Thử lại' gọi lại API |
| `memofit-web/src/components/feedback/ToastContainer.tsx` | Tạo mới | Hàng đợi hiển thị toast thông báo ở góc màn hình |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- **Tầng Dữ Liệu**: Dùng chung cho toàn bộ tính năng memofit-web. Zero Mock.
- **Tầng Trình Diễn**: Giao diện tối giản, thanh lịch, tuân thủ nghiêm ngặt **Strict UI Guardrails** và kỹ năng `design-taste-frontend`.

---

## Smart Links · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

- Đặc tả kỹ thuật FEAT-UI-005: bảng `system_configurations`; file chính `memofit-web/src/components/feedback/Skeleton.tsx`, `memofit-web/src/components/feedback/EmptyState.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UI-005] [[features/ui/FEAT-UI-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web/technical-spec|FEAT-UI-005 · technical-spec]]).
- Kiểm thử FEAT-UI-005: 10 test case `TC-FEAT-UI-005-01`…`TC-FEAT-UI-005-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UI-005] [[features/ui/FEAT-UI-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web/test-spec|FEAT-UI-005 · test-spec]]).
- Lịch sử FEAT-UI-005: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/ui/FEAT-UI-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web/changelog|FEAT-UI-005 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
