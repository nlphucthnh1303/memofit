---
id: features-uiadm-feat-uiadm-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view-plan
layer: 2-spoke
keywords: ["FEAT-UIADM-022", "TASK-UIADM-22", "memofit-admin", "system_configurations", "/api/v1/admin/orders", "/api/v1/payment/orders", "/api/v1/dashboard/admin-summary", "trang", "quan", "don", "hang", "doi", "soat", "payos", "orders", "reconciliation", "view"]
related_code: ["memofit-admin/src/app/components/billing/orders/orders.ts", "memofit-admin/src/app/components/billing/orders/orders.html"]
ai_links:
  - target: "[[features/uiadm/FEAT-UIADM-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-022"
  - target: "[[features/uiadm/FEAT-UIADM-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIADM-022"
---

# Implementation Plan: [FEAT-UIADM-022] - Trang Quan Ly Don Hang va Doi Soat PayOS Orders Reconciliation View

- **Mã tính năng**: `FEAT-UIADM-022`
- **Task ID**: `TASK-UIADM-22`
- **Mục tiêu tính năng**: Trang Quan Ly Don Hang va Doi Soat PayOS Orders Reconciliation View
- **Phân hệ mục tiêu**: `memofit-admin`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Ngoài phạm vi đặc tả (OQ-19)
> - Quy tắc liên quan: BR-ADM-12, BR-LIM-04, OQ-19
> - Chênh lệch với đặc tả: đối soát tài chính PayOS thật (mã tham chiếu ngân hàng, payload webhook, phục vụ kế toán) không có trong đặc tả; BR-LIM-04 chỉ cần Sandbox hoặc mô phỏng xác nhận thanh toán. Phần thuộc đặc tả là danh sách đơn và "duyệt đơn nâng cấp" (BR-ADM-12): tài liệu không mô tả, gom về [AUTO-SKIP] [[features/toeic/feat-toeic-012-quan-tri-hoc-vien-goi-han-muc-ai-nang-cap-ma-kich-hoat-va-thong-ke/plan|FEAT-TOEIC-012 · plan]]. e2e bỏ qua thanh toán với lý do "Out of MVP scope" (`e2e/specs/07-subscription-payos-checkout.spec.ts:5`).
> - Sai lệch với code: file thật `memofit-admin/src/app/components/billing/orders/orders.ts` (route `/dashboard/billing/orders`, `memofit-admin/src/app/app.routes.ts:59`); `GET /api/subscriptions/admin/orders` chỉ lọc `status` (`memofit-api/src/services/subscription.service.js:291-332`), không có `date_from/date_to/ref_code`, không có `/api/v1/admin/orders` hay `/api/v1/payment/orders`; không có drawer webhook, nút Copy, thao tác duyệt đơn; số liệu "Doanh thu đã thu" chỉ cộng 20 đơn của trang hiện tại (`orders.ts:61-76`) và không có phân trang; mọi trạng thái khác PAID/PENDING đều hiện "Đã hủy" (`orders.html:108`).
> - Điểm chờ chốt: OQ-19

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Đối soát tài chính PayOS: Bảng danh sách đơn hàng VietQR, mã tham chiếu ngân hàng, số tiền VND, trạng thái (PAID, PENDING, CANCELLED), thời gian nhận Webhook.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
- **Frontend Pattern**: Financial Reconciliation Table, Date Range Picker Filter, Transaction Detail Drawer
- **Lý do lựa chọn & Cách áp dụng**: Phục vụ kế toán và ban quản trị đối soát doanh thu ngân hàng chuẩn xác 100%.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Quan Ly Don Hang va Doi Soat PayOS Orders Reconciliation View` trên phân hệ `memofit-admin`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
1. **Phân hệ trực tiếp**: `memofit-admin`.
2. **Quy chuẩn Form & Label**: Đơn hàng PAID có badge xanh lá, mã tham chiếu ngân hàng có nút Copy nhanh..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
- Tương tác với State Management: `GET /api/subscriptions/admin/orders` (params: `page`, `limit`, `status`; không có lọc khoảng ngày hay mã tham chiếu).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-admin/src/app/components/billing/orders/orders.ts` | Đã có | Bảng đối soát đơn hàng PayOS |
| `memofit-admin/src/app/components/billing/orders/orders.html` | Đã có | Template bảng đối soát tài chính có bộ lọc khoảng ngày |
| `memofit-admin/src/app/components/billing/order-detail-drawer.component.ts` | Chưa có trong code | Drawer xem chi tiết payload webhook và mã tham chiếu VietQR |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat
- **Tầng Trình Diễn**: Đơn hàng PAID có badge xanh lá, mã tham chiếu ngân hàng có nút Copy nhanh..
- **Tầng Logic & State**: `GET /api/subscriptions/admin/orders` (params: `page`, `limit`, `status`; không có lọc khoảng ngày hay mã tham chiếu).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIADM-022 Trang Quan Ly Don Hang va Doi Soat

- Đặc tả kỹ thuật FEAT-UIADM-022: endpoint `GET /api/subscriptions/admin/orders` (params: `page`, `limit`, `status`; không có lọc khoảng ngày hay mã tham chiếu); bảng `subscription_orders`, `users`, `subscription_plans`; file chính `memofit-admin/src/app/components/billing/orders/orders.ts`, `memofit-admin/src/app/components/billing/orders/orders.html` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIADM-022] [[features/uiadm/FEAT-UIADM-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/technical-spec|FEAT-UIADM-022 · technical-spec]]).
- Kiểm thử FEAT-UIADM-022: 10 test case `TC-FEAT-UIADM-022-01`…`TC-FEAT-UIADM-022-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIADM-022] [[features/uiadm/FEAT-UIADM-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/test-spec|FEAT-UIADM-022 · test-spec]]).
- Lịch sử FEAT-UIADM-022: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiadm/FEAT-UIADM-022-trang-quan-ly-don-hang-va-doi-soat-payos-orders-reconciliation-view/changelog|FEAT-UIADM-022 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
