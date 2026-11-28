---
id: features-payment-feat-payment-002-payos-webhook-receiver-xac-thuc-chu-ky-hmac-va-doi-soat-api-pay-02-test-spec
layer: 3-leaf
keywords: ["FEAT-PAYMENT-002", "TASK-P5-04", "memofit-api", "system_configurations", "users", "/api/v1/webhooks/payos", "/api/v1/payment/payos/webhook", "/api/v1/payment/payos/create", "payos", "webhook", "receiver", "xac", "thuc", "chu", "hmac", "doi", "soat", "api", "pay"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/services/payos.service.js", "memofit-api/src/controllers/subscription.controller.js", "memofit-api/src/routes/subscription.route.js"]
ai_links: []
---

# Test Specification: [FEAT-PAYMENT-002] - PayOS Webhook Receiver Xac thuc Chu ky HMAC va Doi soat API-PAY-02

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `PAYMENT` | **Sprint**: `Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao`  
> **Cờ đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- **Vai trò bắt buộc (Required Role)**: `LEARNER (Thanh toán) / SYSTEM_WEBHOOK (PayOS gửi tín hiệu)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: orders, subscription_orders & payos_transactions
-- Bản ghi kiểm thử mẫu:
orders (id: 6001, user_id: 101, plan_id: 2, order_code: 893021, amount: 599000, status: 'PENDING', payment_gateway: 'PAYOS', created_at: NOW()); subscription_orders (order_id: 6001, payos_payment_link_id: 'pl_01HGB8294Z', qr_code: '00020101021238540010A00000072701240006970422011489302152045814530370454065990005802VN62140810MEMOFIT6304E8A2')
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Khởi tạo thanh toán gói PRO 599k | `Gói cước đang active` | `LEARNER` | **Gọi PayOS tạo link thanh toán, trả về VietQR** | `200 OK (QR Code Generated)` |
| `R-02` | PayOS Webhook bắn về kèm HMAC SHA256 chuẩn | `Đơn hàng đang PENDING` | `SYSTEM_WEBHOOK` | **Chuyển status=PAID, kích hoạt PRO 365 ngày** | `200 OK (Order Activated)` |
| `R-03` | Webhook bị hacker giả mạo chữ ký HMAC | `Signature không khớp secret key` | `ANONYMOUS` | **Chặn đứng ngay lập tức, ghi log cảnh báo an ninh** | `401 Unauthorized (ERR_INVALID_SIGNATURE)` |
| `R-04` | Học viên quét QR thanh toán thừa hoặc thiếu 1đ | `Số tiền webhook khác đơn hàng` | `SYSTEM_WEBHOOK` | **Ghi nhận trạng thái MISMATCH, đưa vào hàng đợi đối soát** | `422 Unprocessable (ERR_AMOUNT_MISMATCH)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Số tiền thanh toán (amount), Chữ ký Webhook HMAC SHA256`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Số tiền thanh toán (VND)** | `0đ` | `1,000đ (Min PayOS)` | `599,000đ (Chuẩn đơn hàng)` | `100,000,000đ (Max giao dịch)` | `100,000,001đ` | `Số tiền float lẻ 599.50đ, null` |
| **Mã đơn hàng (order_code)** | `0 (Số 0)` | `1` | `893021 (Int 6 số chuẩn)` | `9007199254740991 (Max Safe Int)` | `Tràn số BigInt` | `Chuỗi chứa chữ cái` |
| **Độ trễ Webhook (latency)** | `0.5s (Tức thì)` | `5s (Bình thường)` | `30s (Mạng chậm)` | `120s (Timeout PayOS)` | `T+1 ngày (Bắn lại)` | `Chữ ký rỗng, chữ ký sai 1 ký tự` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-PAYMENT-002-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `LEARNER (Thanh toán) / SYSTEM_WEBHOOK (PayOS gửi tín hiệu)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-PAYMENT-002-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-PAYMENT-002-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-PAYMENT-002-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-PAYMENT-002-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-PAYMENT-002-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-PAYMENT-002-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-PAYMENT-002-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-PAYMENT-002-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-PAYMENT-002-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-PAYMENT-002
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-PAYMENT-002

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- **Kịch bản tích hợp**: `Giả lập Webhook PayOS bắn về, verify chữ ký HMAC hợp lệ, tự động kích hoạt gói PRO trong DB`
- **Hợp đồng kế thừa**: `POST /api/v1/payment/payos/webhook, HMAC SHA256 Signature Verification, orders, subscriptions tables`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-PAYMENT-002 PayOS Webhook Receiver Xac thuc Chu ky HMAC
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
