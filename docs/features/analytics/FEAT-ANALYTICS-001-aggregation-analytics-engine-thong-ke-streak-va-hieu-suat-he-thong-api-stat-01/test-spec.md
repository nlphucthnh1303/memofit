---
id: features-analytics-feat-analytics-001-aggregation-analytics-engine-thong-ke-streak-va-hieu-suat-he-thong-api-stat-01-test-spec
layer: 3-leaf
keywords: ["FEAT-ANALYTICS-001", "TASK-P4-04", "memofit-api", "system_configurations", "user_streak_history", "/api/v1/client/analytics/streak.", "/api/v1/analytics/streak", "/api/v1/analytics/heatmap", "aggregation", "analytics", "engine", "thong", "streak", "hieu", "suat", "api", "stat"]
related_code: ["memofit-api/src/services/analytics.service.js", "memofit-api/src/services/analytics.service.js", "memofit-api/src/controllers/analytics.controller.js", "memofit-api/src/routes/analytics.route.js"]
ai_links: []
---

# Test Specification: [FEAT-ANALYTICS-001] - Aggregation Analytics Engine Thong ke Streak va Hieu suat He thong API-STAT-01

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `ANALYTICS` | **Sprint**: `Sprint 7: Thống Kê Thói Quen (Streak 365) & Cá Nhân Hóa`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`MEDIUM`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- **Vai trò bắt buộc (Required Role)**: `LEARNER (Xem streak cá nhân) / SUPER_ADMIN (Xem doanh thu tổng)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: daily_study_logs, streaks & subscription_orders
-- Bản ghi kiểm thử mẫu:
streaks (user_id: 101, current_streak: 15, longest_streak: 42, last_activity_date: CURRENT_DATE); daily_study_logs (user_id: 101, study_date: CURRENT_DATE, total_minutes: 18, words_learned: 10); subscription_orders (order_code: 893021, amount: 599000, status: 'PAID', paid_at: NOW())
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Học viên học đủ 15 phút hôm nay | `last_activity_date là hôm qua` | `LEARNER` | **Tăng streak +1, thắp sáng ô ngày trên Heatmap** | `200 OK (Streak: 16 days)` |
| `R-02` | Học viên bỏ học 1 ngày hôm qua | `last_activity_date là 2 ngày trước` | `LEARNER` | **Reset streak về 1 hôm nay (Không phạt tim/tiền)** | `200 OK (Streak Reset to 1)` |
| `R-03` | Admin xem báo cáo doanh thu PayOS 30 ngày | `Có 150 đơn hàng PAID` | `SUPER_ADMIN` | **Tổng hợp biểu đồ doanh thu theo ngày và tỷ lệ Free->PRO** | `200 OK (Revenue Aggregated)` |
| `R-04` | Lọc doanh thu với startDate > endDate | `Admin chọn ngày kết thúc trước ngày bắt đầu` | `SUPER_ADMIN` | **Báo lỗi khoảng ngày không hợp lệ** | `422 Unprocessable (ERR_INVALID_DATE_RANGE)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Khoảng thời gian thống kê (date_range), Số ngày Streak`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Số ngày Streak (current_streak)** | `0 ngày (Mới bắt đầu)` | `1 ngày (Ngày đầu)` | `15 ngày (Bình thường)` | `365 ngày (Trọn vẹn 1 năm)` | `366 ngày` | `Streak âm, số float` |
| **Khoảng ngày lọc doanh thu (days)** | `0 ngày` | `1 ngày (Hôm nay)` | `30 ngày (Tháng này)` | `365 ngày (Năm nay)` | `3660 ngày (10 năm)` | `Ngày bắt đầu lớn hơn ngày kết thúc` |
| **Tổng thời gian học/ngày (minutes)** | `0 phút` | `1 phút` | `15 phút (Đạt mục tiêu)` | `720 phút (12 tiếng)` | `1440 phút (24 tiếng)` | `Thời gian âm, null` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-ANALYTICS-001-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `LEARNER (Xem streak cá nhân) / SUPER_ADMIN (Xem doanh thu tổng)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-ANALYTICS-001-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-ANALYTICS-001-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-ANALYTICS-001-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-ANALYTICS-001-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-ANALYTICS-001-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-ANALYTICS-001-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-ANALYTICS-001-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-ANALYTICS-001-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-ANALYTICS-001-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-ANALYTICS-001
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-ANALYTICS-001

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- **Kịch bản tích hợp**: `Học viên hoàn thành bài học, tự động tăng streak count, ghi log học và tính toán ma trận 365 ngày`
- **Hợp đồng kế thừa**: `GET /api/v1/analytics/streak, users (current_streak, longest_streak), user_streak_history tables`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-ANALYTICS-001 Aggregation Analytics Engine Thong ke Streak va Hieu
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
