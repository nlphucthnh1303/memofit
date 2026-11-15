---
id: features-ui-feat-ui-005-feedback-feedback-states-skeleton-loading-emptystate-erroralert-toast-memofit-web-test-spec
layer: 3-leaf
keywords: ["FEAT-UI-005", "TASK-UI-05", "memofit-web", "system_configurations", "feedback", "states", "skeleton", "loading", "emptystate", "erroralert", "toast", "memofit", "web"]
related_code: ["memofit-web/src/components/feedback/Skeleton.tsx", "memofit-web/src/components/feedback/EmptyState.tsx", "memofit-web/src/components/feedback/ErrorAlert.tsx", "memofit-web/src/components/feedback/ToastContainer.tsx"]
ai_links: []
---

# Test Specification: [FEAT-UI-005] - Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast memofit-web

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `UI` | **Sprint**: `Sprint 0: Nền Tảng Kỹ Thuật & Design System`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`MEDIUM`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- **Vai trò bắt buộc (Required Role)**: `LEARNER (Giao diện Web) hoặc ADMIN (Giao diện Admin)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: UI Components, Reactive Forms & State Signals
-- Bản ghi kiểm thử mẫu:
Client LocalStorage (jwt_token: 'valid_token_string', user_profile: '{id: 101, name: "Learner"}'); AppStore Signal (is_authenticated: true, current_theme: 'DARK', active_module: 'DASHBOARD')
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | API trả về 200 JSON hợp lệ | `Component mount thành công` | `USER` | **Ẩn Skeleton shimmer, render giao diện mượt 60fps** | `UI State: SUCCESS` |
| `R-02` | Mất mạng hoặc API phản hồi 500 | `Component đang fetch data` | `USER` | **Hiển thị ErrorAlert trung thực kèm nút 'Thử lại' (No-Mock)** | `UI State: ERROR_BANNER` |
| `R-03` | API trả về danh sách rỗng [] | `Không có bản ghi nào trong DB` | `USER` | **Hiển thị EmptyState card thanh lịch kèm icon hướng dẫn** | `UI State: EMPTY_STATE` |
| `R-04` | Người dùng click liên tiếp 5 lần vào nút Submit | `Form đang trong trạng thái gửi` | `USER` | **Nút bị disabled, ngăn chặn duplicate request** | `UI State: SUBMITTING_DISABLED` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Viewport Width (px), Độ trễ mạng (Network Latency ms)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Chiều rộng màn hình (Viewport px)** | `320px (Màn hình siêu nhỏ)` | `375px (iPhone SE)` | `768px (iPad)` | `1440px (Desktop Full)` | `2560px (Màn 2K)` | `Xoay ngang màn hình (Orientation Change)` |
| **Độ trễ mạng API (Latency)** | `0ms (Local cache)` | `50ms (Mạng nhanh)` | `800ms (Bình thường)` | `5000ms (Mạng yếu 3G)` | `15000ms (Timeout)` | `Mất mạng đột ngột (Offline navigator.onLine=false)` |
| **Độ dài văn bản hiển thị** | `0 ký tự (Rỗng)` | `1 ký tự` | `30 ký tự (Chuẩn)` | `100 ký tự (Dài)` | `500 ký tự (Gây tràn khung)` | `Ký tự Unicode phức tạp không gãy dòng` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-UI-005-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `LEARNER (Giao diện Web) hoặc ADMIN (Giao diện Admin)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-UI-005-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-UI-005-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-UI-005-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-UI-005-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-UI-005-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-UI-005-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-UI-005-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-UI-005-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-UI-005-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-UI-005
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-UI-005

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- **Kịch bản tích hợp**: `Kiểm tra chuyển trạng thái từ Loading (Skeleton) -> Success hoặc Error Alert trung thực kèm Retry`
- **Hợp đồng kế thừa**: `Feedback States: SkeletonLoader, EmptyStateCard, ErrorAlertBanner, ToastNotification`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-UI-005 Feedback Feedback States Skeleton Loading EmptyState ErrorAlert Toast
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
