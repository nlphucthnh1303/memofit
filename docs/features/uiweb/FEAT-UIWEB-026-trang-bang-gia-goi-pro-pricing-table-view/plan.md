---
id: features-uiweb-feat-uiweb-026-trang-bang-gia-goi-pro-pricing-table-view-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-026", "TASK-UIWEB-26", "memofit-web", "subscription_plans", "system_configurations", "/api/v1/subscriptions/plans", "trang", "bang", "gia", "goi", "pro", "pricing", "table", "view"]
related_code: ["memofit-web/src/features/payment/PaymentModal.tsx", "memofit-web/src/services/subscriptionService.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-026"
  - target: "[[features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-026"
---

# Implementation Plan: [FEAT-UIWEB-026] - Trang Bang Gia Goi PRO Pricing Table View

- **Mã tính năng**: `FEAT-UIWEB-026`
- **Task ID**: `TASK-UIWEB-26`
- **Mục tiêu tính năng**: Trang Bang Gia Goi PRO Pricing Table View
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

> **Đối chiếu đặc tả nghiệp vụ · rà soát 2026-11-27**
> - Phân loại: Lệch đặc tả
> - Quy tắc liên quan: BR-PAY-01..08, BR-ADM-11, BR-LIM-04
> - Chênh lệch với đặc tả: Plan mô tả quyền lợi Pro "Không giới hạn từ vựng, Full lộ trình" và chu kỳ 1 tháng / 1 năm; đặc tả quy định quyền lợi theo BR-PAY-02..07 (chủ đề tới 800+, đủ 7 Part, AI khoảng 30–50 lượt/ngày) và thời hạn tháng / quý / trọn khóa (BR-ADM-11). Header ghi Pro là "AI Không giới hạn" và Free mặc định 5 lượt (Header.tsx:65-72), trái BR-PAY-05 / BR-PAY-06.
> - Sai lệch với code: Không có PricingTableView / PricingPlanCard / BillingCycleToggle; bảng giá là tab "Gói cước PRO" trong `features/payment/PaymentModal.tsx` (mount ở App.tsx:141), không có bảng so sánh Free / Pro, không hiện danh sách `features` của gói. Endpoint thật `GET /api/v1/subscriptions/plans` (công khai), không có `/api/v1/billing/plans/public`. Đã sửa đường dẫn file, endpoint.
> - Điểm chờ chốt: OQ-06, OQ-17. Quản trị gói, duyệt nâng cấp, mã kích hoạt: FEAT-TOEIC-012.

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
- **Độ phức tạp task**: 🟡 MEDIUM
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash | Thinking: Medium
- **Lý do**: Bảng so sánh gói dịch vụ: Gói Miễn phí vs Gói PRO (Không giới hạn từ vựng, Full lộ trình, AI giải thích chuyên sâu), chuyển đổi 1 Tháng vs 1 Năm có badge tiết kiệm 30%.

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
- **Frontend Pattern**: Pricing Comparison Matrix, Plan Toggle Switch, Featured Plan Highlight
- **Lý do lựa chọn & Cách áp dụng**: Tối ưu tỷ lệ chuyển đổi học viên nâng cấp lên gói PRO, thông tin giá tiền VND minh bạch.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
Xây dựng giao diện thực tế hoàn chỉnh cho `Trang Bang Gia Goi PRO Pricing Table View` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Gói PRO 1 Năm có viền sáng nổi bật (Popular Choice), giá tiền format chuẩn 599.000 đ..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
- Tương tác với State Management: Lấy danh sách subscription_plans từ API /api/v1/subscriptions/plans..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/payment/PaymentModal.tsx` | Đã có | Tab "Gói cước PRO": danh sách gói dạng radio, giá, badge tiết kiệm; mở từ Header / Hồ sơ / các tab khóa PRO |
| `memofit-web/src/services/subscriptionService.ts` | Đã có | getPlans |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View
- **Tầng Trình Diễn**: Gói PRO 1 Năm có viền sáng nổi bật (Popular Choice), giá tiền format chuẩn 599.000 đ..
- **Tầng Logic & State**: Lấy danh sách subscription_plans từ API /api/v1/subscriptions/plans..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-026 Trang Bang Gia Goi PRO Pricing Table View

- Đặc tả kỹ thuật FEAT-UIWEB-026: endpoint `GET /api/v1/subscriptions/plans`; bảng `subscription_plans`; file chính `memofit-web/src/features/payment/PaymentModal.tsx`, `memofit-web/src/services/subscriptionService.ts` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-026] [[features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/technical-spec|FEAT-UIWEB-026 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-026: 10 test case `TC-FEAT-UIWEB-026-01`…`TC-FEAT-UIWEB-026-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-026] [[features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/test-spec|FEAT-UIWEB-026 · test-spec]]).
- Lịch sử FEAT-UIWEB-026: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-026-trang-bang-gia-goi-pro-pricing-table-view/changelog|FEAT-UIWEB-026 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
