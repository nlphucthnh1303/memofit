---
id: features-billing-feat-billing-003-background-worker-quet-thue-bao-het-han-va-chuyen-trang-thai-api-cron-01-test-spec
layer: 3-leaf
keywords: ["FEAT-BILLING-003", "TASK-P5-05", "memofit-api", "subscription_plans", "system_configurations", "user_subscriptions", "users", "/api/v1/billing/subscriptions/my", "background", "worker", "quet", "thue", "bao", "het", "han", "chuyen", "trang", "thai", "api", "cron"]
related_code: ["memofit-api/src/services/subscription.service.js", "memofit-api/src/routes/subscription.route.js", "memofit-api/src/services/subscriptionGuard.service.js"]
ai_links: []
---

# Test Specification: [FEAT-BILLING-003] - Background Worker Quet Thue bao Het han va Chuyen trang thai API-CRON-01

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `BILLING` | **Sprint**: `Sprint 8: Thương Mại Hóa VietQR PayOS & Thuê Bao`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- **Vai trò bắt buộc (Required Role)**: `SUPER_ADMIN hoặc ACCOUNTANT (Admin) / LEARNER (Web)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: subscription_plans, subscriptions & users
-- Bản ghi kiểm thử mẫu:
subscription_plans (id: 2, plan_code: 'PRO_1YEAR', title: 'Gói PRO 1 Năm', price_vnd: 599000, duration_days: 365, is_active: true); subscriptions (id: 4001, user_id: 101, plan_id: 2, status: 'ACTIVE', start_date: NOW() - INTERVAL '30 days', end_date: NOW() + INTERVAL '335 days', auto_renew: false)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Tạo gói PRO mới giá 599,000đ, hạn 365 ngày | `plan_code duy nhất chưa tồn tại` | `SUPER_ADMIN` | **Lưu gói cước, hiển thị trên bảng giá** | `201 Created (Plan Created)` |
| `R-02` | Worker quét thấy thuê bao có end_date < NOW() | `Status đang là ACTIVE` | `SYSTEM_CRON` | **Cập nhật status=EXPIRED, hạ quyền về FREE** | `200 OK (Auto-Downgraded)` |
| `R-03` | Gia hạn thủ công cho học viên có đơn vị lỗi | `Học viên đang active` | `SUPER_ADMIN` | **Cộng thêm 30 ngày vào end_date hiện tại** | `200 OK (Extended +30 days)` |
| `R-04` | Sửa giá gói cước về số âm (-50,000đ) | `Admin nhập nhầm` | `SUPER_ADMIN` | **Chặn validation lỗi giá tiền không được âm** | `422 Unprocessable Entity (ERR_INVALID_PRICE)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Giá gói cước (price_vnd), Thời hạn gói (duration_days)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Giá gói cước (VND)** | `-1,000đ` | `0đ (Miễn phí)` | `599,000đ (Chuẩn gói 1 năm)` | `50,000,000đ (Trần max)` | `50,000,001đ` | `Chuỗi text 'free', số lẻ 1.5đ` |
| **Số ngày sử dụng (duration_days)** | `0 ngày` | `1 ngày (Gói dùng thử)` | `30 ngày (1 tháng)` | `365 ngày (1 năm)` | `3660 ngày (10 năm)` | `Số ngày âm, null` |
| **Ngày hết hạn (end_date)** | `Quá khứ 1 giây (Hết hạn)` | `Hôm nay 00:00` | `Tương lai 30 ngày` | `Tương lai 365 ngày` | `Năm 2099` | `Ngày không hợp lệ '2026-02-31'` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-BILLING-003-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `SUPER_ADMIN hoặc ACCOUNTANT (Admin) / LEARNER (Web)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-BILLING-003-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-BILLING-003-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-BILLING-003-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-BILLING-003-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-BILLING-003-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-BILLING-003-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-BILLING-003-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-BILLING-003-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-BILLING-003-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-BILLING-003
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-BILLING-003

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- **Kịch bản tích hợp**: `Worker quét thuê bao quá hạn, tự động cập nhật status=EXPIRED và hạ cấp tài khoản về FREE`
- **Hợp đồng kế thừa**: `Node-cron / BullMQ Worker, Daily Check Expired Subscriptions`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-BILLING-003 Background Worker Quet Thue bao Het han va
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
