---
id: features-uiadm-feat-uiadm-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-020", "TASK-UIADM-20", "memofit-admin", "system_configurations", "/api/v1/admin/subscriptions/plans", "/api/v1/admin/subscriptions/plans/:id..", "/api/v1/billing/plans", "/api/v1/dashboard/admin-summary", "trang", "quan", "tri", "goi", "cuoc", "pro", "subscription", "plans", "management", "view"]
related_code: ["memofit-admin/src/app/components/billing/plans/plans.ts", "memofit-admin/src/app/components/billing/plans/plans.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-020"
  - target: "[[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-020"
---

# Implementation Plan: [FEAT-UIADM-020] - Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View

- **Mã tính năng**: `FEAT-UIADM-020`
- **Task ID**: `TASK-UIADM-20`
- **Mục tiêu tính năng**: Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-ADM-11, BR-PAY-05, BR-PAY-06, BR-PAY-08, BR-LIM-04
> - Chênh lệch với đặc tả: BR-ADM-11 yêu cầu thời hạn tháng / quý / trọn khóa, danh sách quyền lợi mở khóa và hạn mức lượt AI theo ngày/tháng cho từng gói; tài liệu chỉ có giá, số ngày, bật/tắt bán, ví dụ gói "1 Tháng, 1 Năm", không nói tới hạn mức AI. Phần BR-ADM-11 gom về [AUTO-SKIP] [[features/toeic/feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke/plan|FEAT-TOEIC-012 · plan]].
> - Sai lệch với code: file thật `memofit-admin/src/app/components/billing/plans/plans.ts` (route `/dashboard/billing/plans`, `memofit-admin/src/app/app.routes.ts:57`), modal sửa nằm trong `plans.html`; API thật `GET /api/subscriptions/plans/all`, `POST /api/subscriptions/plans`, `PUT/DELETE /api/subscriptions/plans/:id` (`memofit-api/src/routes/subscription.route.js:30-33`), không có `/api/v1/admin/subscriptions/plans`; bảng `subscription_plans` không có cột hạn mức AI hay loại thời hạn (`memofit-api/prisma/schema.prisma:165-178`), seed có PRO_1M / PRO_6M / PRO_1Y = 30 / 180 / 365 ngày (`memofit-api/prisma/seed_master.js:100-122`), không có gói quý; `features` chỉ là chữ hiển thị, quyền Pro thật là "có thuê bao ACTIVE hoặc role PRO_USER" (`memofit-api/src/services/subscriptionGuard.service.js:63-66`); lưu gói không xử lý lỗi (`plans.ts:121-135`).
> - Điểm chờ chốt: OQ-06, OQ-17; đề xuất OQ mới: hạn mức AI lưu theo gói (BR-ADM-11) hay trong `system_configurations` (OQ-06)

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: CMS Gói cước: Danh sách gói cước (1 Tháng, 1 Năm), nút 'Thêm Gói Mới' trên Header; Form chỉnh sửa giá tiền VND, số ngày sử dụng, bật/tắt bán.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
- **Frontend Pattern**: Plan Pricing Card Grid, Reactive Currency Form, Status Toggle
- **Lý do lựa chọn & Cách áp dụng**: Quản trị danh mục giá cước kinh doanh minh bạch, không hardcode giá.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Tri Goi Cuoc PRO Subscription Plans Management View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Ô nhập giá tiền tự động format VND (ví dụ: 599,000 VND), không helperText thừa..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
- Tương tác với State Management: `GET /api/subscriptions/plans/all`, `POST /api/subscriptions/plans`, `PUT /api/subscriptions/plans/:id`.
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/billing/plans/plans.ts` | Đã có | Trang quản trị các gói cước |
| `memofit-admin/src/app/components/billing/plans/plans.html` | Đã có | Template quản trị gói cước có nút Thêm mới ở Header |
| `memofit-admin/src/app/components/billing/plan-edit-dialog.component.ts` | Chưa có trong code (modal sửa gói viết trong `plans.html`) | Dialog chỉnh sửa giá tiền và số ngày dùng |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans
- **Tầng Trình Diễn**: Ô nhập giá tiền tự động format VND (ví dụ: 599,000 VND), không helperText thừa..
- **Tầng Logic & State**: `GET /api/subscriptions/plans/all`, `POST /api/subscriptions/plans`, `PUT /api/subscriptions/plans/:id`.
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-020 Trang Quan Tri Goi Cuoc PRO Subscription Plans

- Đặc tả kỹ thuật FEAT-UIADM-020: endpoint `GET /api/subscriptions/plans/all`, `POST /api/subscriptions/plans`, `PUT /api/subscriptions/plans/:id`; bảng `subscription_plans`; file chính `memofit-admin/src/app/components/billing/plans/plans.ts`, `memofit-admin/src/app/components/billing/plans/plans.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-020] [[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/technical-spec|FEAT-UIADM-020 · technical-spec]]).
- Kiểm thử FEAT-UIADM-020: 10 test case `TC-FEAT-UIADM-020-01`…`TC-FEAT-UIADM-020-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-020] [[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/test-spec|FEAT-UIADM-020 · test-spec]]).
- Lịch sử FEAT-UIADM-020: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-020-trang-quan-tri-goi-cuoc-pro-subscription-plans-management-view/changelog|FEAT-UIADM-020 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
