---
id: features-uiweb-feat-uiweb-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-028", "TASK-UIWEB-28", "memofit-web", "system_configurations", "/api/v1/subscriptions/orders/my", "lich", "giao", "dich", "quan", "thue", "bao", "subscription", "order", "history", "view"]
related_code: ["memofit-web/src/features/payment/PaymentModal.tsx", "memofit-web/src/services/subscriptionService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-028"
  - target: "[[features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-028"
---

# Implementation Plan: [FEAT-UIWEB-028] - Lich Su Giao Dich va Quan Ly Thue Bao Subscription Order History View

- **Mã tính năng**: `FEAT-UIWEB-028`
- **Task ID**: `TASK-UIWEB-28`
- **Mục tiêu tính năng**: Lich Su Giao Dich va Quan Ly Thue Bao Subscription Order History View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P1`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Khớp đặc tả (thiếu trạng thái hết hạn)
> - Quy tắc liên quan: BR-LIM-04, BR-PAY-08, BR-SYS-01
> - Chênh lệch với đặc tả: "Tải hóa đơn điện tử" không có trong đặc tả; tài liệu thiếu trạng thái hết hạn / gia hạn mà BR-PAY-08 và BR-LIM-04 yêu cầu. Phía API, hạ quyền khi hết hạn chỉ chạy khi Admin gọi `POST /api/v1/subscriptions/admin/cron-expire` (subscription.route.js:41), trước đó role `PRO_USER` vẫn được tính là Pro (subscriptionGuard.service.js:63-66).
> - Sai lệch với code: Không có OrderHistoryView / OrderHistoryRow; lịch sử là tab "Lịch sử đơn hàng" trong `PaymentModal.tsx` (dòng 127, 282 trở đi), gọi `GET /api/v1/subscriptions/orders/my`, không có `/api/v1/users/orders`. Không hiện hạn dùng gói, không có hóa đơn. Đã sửa đường dẫn file, endpoint.
> - Điểm chờ chốt: OQ-17

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
- **Độ phức tạp task**: 🟢 LOW
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash-Lite | Thinking: Low
- **Lý do**: Lịch sử mua hàng cá nhân: xem danh sách đơn hàng đã thanh toán qua PayOS, thời hạn gói PRO hiện tại, tải hóa đơn điện tử.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
- **Frontend Pattern**: Data Table Card Pattern, Status Badge Mapping, Empty History State
- **Lý do lựa chọn & Cách áp dụng**: Cung cấp sự minh bạch tài chính cho học viên.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
Xây dựng giao diện thực tế hoàn chỉnh cho `Lich Su Giao Dich va Quan Ly Thue Bao Subscription Order History View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Bảng sạch sẽ, trạng thái PAID có badge màu xanh ngọc lục bảo..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
- Tương tác với State Management: Tải danh sách đơn hàng từ GET /api/v1/subscriptions/orders/my (tab 'Lịch sử đơn hàng' của PaymentModal).
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/payment/PaymentModal.tsx` | Đã có | Tab "Lịch sử đơn hàng": mã đơn, gói, ngày, số tiền, trạng thái |
| `memofit-web/src/services/subscriptionService.ts` | Đã có | getMyOrders |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue
- **Tầng Trình Diễn**: Bảng sạch sẽ, trạng thái PAID có badge màu xanh ngọc lục bảo..
- **Tầng Logic & State**: Tải danh sách đơn hàng từ GET /api/v1/subscriptions/orders/my (tab 'Lịch sử đơn hàng' của PaymentModal).
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-028 Lich Su Giao Dich va Quan Ly Thue

- Đặc tả kỹ thuật FEAT-UIWEB-028: endpoint `GET /api/v1/subscriptions/orders/my`, `GET /api/v1/subscriptions/my`; bảng `subscription_orders`, `user_subscriptions`; file chính `memofit-web/src/features/payment/PaymentModal.tsx`, `memofit-web/src/services/subscriptionService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-028] [[features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/technical-spec|FEAT-UIWEB-028 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-028: 10 test case `TC-FEAT-UIWEB-028-01`…`TC-FEAT-UIWEB-028-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-028] [[features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/test-spec|FEAT-UIWEB-028 · test-spec]]).
- Lịch sử FEAT-UIWEB-028: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-028-lich-su-giao-dich-va-quan-ly-thue-bao-subscription-order-history-view/changelog|FEAT-UIWEB-028 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
