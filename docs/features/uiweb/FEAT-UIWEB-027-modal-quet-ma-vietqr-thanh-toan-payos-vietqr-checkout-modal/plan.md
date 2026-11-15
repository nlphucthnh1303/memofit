---
id: features-uiweb-feat-uiweb-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal-plan
layer: 2-spoke
keywords: ["FEAT-UIWEB-027", "TASK-UIWEB-27", "memofit-web", "system_configurations", "/api/v1/user-profiles/dashboard", "modal", "quet", "vietqr", "thanh", "toan", "payos", "checkout"]
related_code: ["memofit-web/src/features/payment/VietQrCheckoutModal.tsx", "memofit-web/src/features/payment/QrCodeDisplay.tsx", "memofit-web/src/features/payment/BankTransferDetails.tsx", "memofit-web/src/hooks/usePaymentPolling.ts"]
ai_links:
  - target: "[[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/technical-spec]]"
    when: "viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-027"
  - target: "[[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/test-spec]]"
    when: "viết hoặc chạy test cho FEAT-UIWEB-027"
---

# Implementation Plan: [FEAT-UIWEB-027] - Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal

- **Mã tính năng**: `FEAT-UIWEB-027`
- **Task ID**: `TASK-UIWEB-27`
- **Mục tiêu tính năng**: Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal
- **Phân hệ mục tiêu**: `memofit-web`
- **Mức độ ưu tiên**: `P0`
- **Trạng thái**: `Planned`
- **Ngày tạo**: 2026-11-09

---

### 🎯 KHUYẾN NGHỊ CHẾ ĐỘ THỰC THI (TOKEN ECONOMY) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
- **Độ phức tạp task**: 🔴 HIGH
- **Cấu hình tối ưu**: Model: Gemini 3.8 Flash (High) | Thinking: High
- **Lý do**: Modal thanh toán VietQR PayOS: Hiển thị mã QR động, tên ngân hàng, số tiền chính xác, nội dung chuyển khoản, đồng hồ đếm ngược 15:00 và tự động lắng nghe Webhook thành công (Polling/Socket).

---

## 1. Kiến Trúc & Design Pattern Áp Dụng · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
- **Frontend Pattern**: Checkout Modal Compound, Polling Status Hook, Copy-to-Clipboard Button, Success Animation
- **Lý do lựa chọn & Cách áp dụng**: Tạo trải nghiệm thanh toán không chạm mượt mà, học viên quét mã trên app ngân hàng và web tự động mở gói PRO.

---

## 2. Phân Rã 5 Tầng (5-Layer Architectural Decomposition) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

### Tầng 0: Bản Chất Nghiệp Vụ (Core Business Value) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
Xây dựng giao diện thực tế hoàn chỉnh cho `Modal Quet Ma VietQR Thanh Toan PayOS VietQR Checkout Modal` trên phân hệ `memofit-web`, tuân thủ 100% phong cách thiết kế hiện đại (Linear / Apple aesthetic) và quy chuẩn giao diện doanh nghiệp.

### Tầng 1: Quét Toàn Diện Phạm Vi (Scope Audit) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
1. **Phân hệ trực tiếp**: `memofit-web`.
2. **Quy chuẩn Form & Label**: Mỗi trường có nút Copy nhỏ tiện lợi, thanh đếm ngược thời gian thanh toán 15 phút..
3. **Quy chuẩn Toolbar & Header Action**: Nút tạo mới/thêm mới luôn ở Header điều hướng, thanh toolbar chỉ lọc dữ liệu.
4. **Quy chuẩn Code**: Tuân thủ tuyệt đối **Zero-Comment Policy** (cấm mọi comment trong mã nguồn).

### Tầng 2: Cây Phụ Thuộc & Tác Động Lan Truyền (Dependency Graph) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
- Tương tác với State Management: orderCode, qrCodeUrl, amount, accountNo, description, expiresAt..
- Đảm bảo tính liên kết thông suốt giữa UI Component -> Store / Service -> API.

### Tầng 3: Giả Định Ngầm & Chống Đi Đường Tắt (Anti-Shortcut & Integrity) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
- Tuyệt đối cấm Mock Data (`mock.ts`, fake array initializers trong state).
- Tuyệt đối cấm Mock Fallback: khi có lỗi mạng hoặc API lỗi 500, phải hiển thị Error Alert trung thực kèm nút Thử lại, không tự ý giả lập thành công.

### Tầng 4: Rủi Ro & Đánh Đổi (Risks & Trade-offs) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
- Cấm thiết kế nghèo nàn (anti-slop), đảm bảo khoảng trắng (whitespace) thoáng đãng, tương phản đạt chuẩn WCAG AA.
- Tối ưu hiệu năng render (React memo / Angular Signals), ngăn chặn re-render thừa.

### Tầng 5: Phân Kỳ Thực Thi Tuần Tự (Execution Steps) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
1. Tạo component file và styles theo File Matrix.
2. Thiết lập state management / form controls và binding dữ liệu API thật.
3. Kiểm toán mã nguồn phát hiện gian lận (Zero-Mock, Zero-Hardcode, No helperText).
4. Thực thi kiểm thử và nghiệm thu theo `test-spec.md`.

---

## 3. Danh Sách File Cần Chỉnh Sửa / Tạo Mới (File Matrix) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

| Đường dẫn file | Phân loại | Trách nhiệm chính |
|---|---|---|
| `memofit-web/src/features/payment/VietQrCheckoutModal.tsx` | Tạo mới | Modal quét mã QR thanh toán PayOS |
| `memofit-web/src/features/payment/QrCodeDisplay.tsx` | Tạo mới | Khung hiển thị mã VietQR sắc nét kèm logo ngân hàng |
| `memofit-web/src/features/payment/BankTransferDetails.tsx` | Tạo mới | Bảng sao chép nhanh: Số tài khoản, Ngân hàng, Số tiền, Nội dung |
| `memofit-web/src/hooks/usePaymentPolling.ts` | Tạo mới | Custom hook thăm dò trạng thái đơn hàng mỗi 2 giây |

---

## 4. Phương Án Kỹ Thuật (Data -> Logic -> UI) · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR
- **Tầng Trình Diễn**: Mỗi trường có nút Copy nhỏ tiện lợi, thanh đếm ngược thời gian thanh toán 15 phút..
- **Tầng Logic & State**: orderCode, qrCodeUrl, amount, accountNo, description, expiresAt..
- **Tầng Dữ Liệu**: Kết nối trực tiếp API Backend tương ứng. 100% dữ liệu thật từ PostgreSQL.

---

## Smart Links · FEAT-UIWEB-027 Modal Quet Ma VietQR Thanh Toan PayOS VietQR

- Đặc tả kỹ thuật FEAT-UIWEB-027: endpoint `GET /api/v1/user-profiles/dashboard`; bảng `system_configurations`; file chính `memofit-web/src/features/payment/VietQrCheckoutModal.tsx`, `memofit-web/src/features/payment/QrCodeDisplay.tsx` ([READ-IF: viết hoặc sửa code, API, DTO, DB của FEAT-UIWEB-027] [[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/technical-spec|FEAT-UIWEB-027 · technical-spec]]).
- Kiểm thử FEAT-UIWEB-027: 10 test case `TC-FEAT-UIWEB-027-01`…`TC-FEAT-UIWEB-027-10` (Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat) ([READ-IF: viết hoặc chạy test cho FEAT-UIWEB-027] [[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/test-spec|FEAT-UIWEB-027 · test-spec]]).
- Lịch sử FEAT-UIWEB-027: trạng thái `Planned`, cập nhật gần nhất 2026-11-09 ([AUTO-SKIP] [[features/uiweb/FEAT-UIWEB-027-modal-quet-ma-vietqr-thanh-toan-payos-vietqr-checkout-modal/changelog|FEAT-UIWEB-027 · changelog]]).
- Quy tắc lõi: Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs` ([AUTO-SKIP] [[rules/active-rules|active-rules]]).
