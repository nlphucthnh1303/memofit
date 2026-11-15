---
id: features-learning-feat-learning-001-unit-session-orchestrator-engine-dieu-phoi-phien-hoc-3-buoc-api-unit-01-test-spec
layer: 3-leaf
keywords: ["FEAT-LEARNING-001", "TASK-P3-01", "memofit-api", "quiz_sessions", "system_configurations", "/api/v1/client/units/:id/start", "/api/v1/client/units/submit-step", "/api/v1/client/units/finish.", "/api/v1/learning/sessions/start", "unit", "session", "orchestrator", "engine", "dieu", "phoi", "phien", "hoc", "buoc", "api"]
related_code: ["memofit-api/src/services/unit-session.service.js", "memofit-api/src/controllers/unit-session.controller.js", "memofit-api/src/routes/unit-session.routes.js"]
ai_links: []
---

# Test Specification: [FEAT-LEARNING-001] - Unit Session Orchestrator Engine Dieu phoi Phien hoc 3 Buoc API-UNIT-01

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `LEARNING` | **Sprint**: `Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI`  
> **Cờ đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- **Vai trò bắt buộc (Required Role)**: `LEARNER (Học viên)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: quiz_sessions, quiz_results & user_path_progress
-- Bản ghi kiểm thử mẫu:
quiz_sessions (id: 9001, user_id: 101, unit_id: 101, session_type: 'UNIT_STUDY', current_step: 1, total_steps: 3, progress_percentage: 0.0, is_completed: false, started_at: NOW()); user_path_progress (user_id: 101, current_stage_id: 10, current_unit_id: 101, completed_units_count: 0)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Hoàn thành đủ 3 bước của Unit 1 | `Session đang active, 100% câu đúng` | `LEARNER` | **Ghi nhận completed, mở khóa Unit 2, cộng streak** | `200 OK (Unit Completed, Next Unlocked)` |
| `R-02` | Làm sai câu sắp xếp từ vựng ở bước 3A | `Câu ghép không đúng trật tự` | `LEARNER` | **Hiển thị nút Sắp xếp lại, mở drawer giải thích** | `200 OK (is_correct=false)` |
| `R-03` | Bấm nút Thoát (X) giữa chừng bước 2 | `Tiến độ đang 40%` | `LEARNER` | **Hiển thị Modal cảnh báo lưu dở dang, bảo lưu session** | `200 OK (Session Paused)` |
| `R-04` | Gọi API bước 3 khi chưa học bước 1 và 2 | `quiz_sessions.current_step=1` | `LEARNER` | **Chặn gian lận nhảy cóc, ép học tuần tự** | `403 Forbidden (ERR_STEP_VIOLATION)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Bước học hiện tại (current_step), Tiến độ phần trăm (progress_percentage)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Bước học (current_step)** | `0 (Bất hợp lệ)` | `1 (Flashcard từ vựng)` | `2 (Đọc hiểu tương tác)` | `3 (Luyện viết output)` | `4 (Vượt trần)` | `String 'step_one', null` |
| **Tiến độ bài học (%)** | `-1%` | `0% (Khởi đầu)` | `50% (Hoàn thành bước 2)` | `100% (Hoàn thành Unit)` | `101%` | `NaN, Infinity` |
| **Thời gian trả lời câu hỏi (seconds)** | `0.1s (Quá nhanh/Bot)` | `1s` | `15s (Trung bình)` | `300s (Treo máy)` | `301s (Hết phiên)` | `Thời gian âm, đồng hồ hệ thống tua ngược` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-LEARNING-001-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `LEARNER (Học viên)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-LEARNING-001-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-LEARNING-001-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-LEARNING-001-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-LEARNING-001-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-LEARNING-001-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-LEARNING-001-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-LEARNING-001-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-LEARNING-001-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-LEARNING-001-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-LEARNING-001
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-LEARNING-001

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- **Kịch bản tích hợp**: `Khởi tạo phiên học Unit, điều phối tuần tự 3 bước: Flashcard -> Đọc hiểu -> Dịch câu, ghi nhận điểm và hoàn thành`
- **Hợp đồng kế thừa**: `POST /api/v1/learning/sessions/start, POST /api/v1/learning/sessions/step, quiz_sessions table`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-LEARNING-001 Unit Session Orchestrator Engine Dieu phoi Phien hoc
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
