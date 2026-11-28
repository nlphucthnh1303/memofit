---
id: features-exam-feat-exam-002-giao-dien-quan-tri-ngan-hang-de-thi-placement-test-va-ky-thi-adm-exam-01-test-spec
layer: 3-leaf
keywords: ["FEAT-EXAM-002", "TASK-P4-11", "memofit-admin", "exam_questions", "exams", "system_configurations", "/api/v1/exams/placement/submit", "giao", "dien", "quan", "tri", "ngan", "hang", "thi", "placement", "test", "adm", "exam"]
related_code: ["memofit-admin/src/app/components/exams/exam-list/exam-list.ts", "memofit-admin/src/app/components/exams/exam-detail/exam-detail.ts", "memofit-admin/src/app/services/exams.service.ts", "memofit-admin/src/app/services/exam-questions.service.ts"]
ai_links: []
---

# Test Specification: [FEAT-EXAM-002] - Giao dien Quan tri Ngan hang De thi Placement Test va Ky thi ADM-EXAM-01

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `EXAM` | **Sprint**: `Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`LOW`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- **Vai trò bắt buộc (Required Role)**: `LEARNER (Làm bài) / CONTENT_EDITOR (Soạn đề)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: exams, exam_questions, questions & exam_submissions
-- Bản ghi kiểm thử mẫu:
exams (id: 501, title: 'Placement Assessment Test', total_questions: 20, time_limit_minutes: 15, is_active: true); exam_questions (exam_id: 501, question_id: 801, order_index: 1); exam_submissions (id: 7001, user_id: 101, exam_id: 501, score: 0.0, started_at: NOW(), is_submitted: false)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Nộp bài thi đúng hạn với 16/20 câu đúng | `Đang trong 15 phút làm bài` | `LEARNER` | **Chấm 80 điểm, đề xuất xếp lớp cấp độ B1** | `200 OK (CEFR Level B1)` |
| `R-02` | Đồng hồ đếm ngược về 00:00 | `Học viên chưa kịp bấm Nộp bài` | `LEARNER` | **Tự động thu bài, chấm trên số câu đã chọn** | `200 OK (Auto-Submitted)` |
| `R-03` | Gửi request nộp bài lần 2 cho đề đã nộp | `is_submitted=true` | `LEARNER` | **Từ chối nộp lại, trả về kết quả đã chấm** | `400 Bad Request (ERR_ALREADY_SUBMITTED)` |
| `R-04` | Tạo đề thi mới nhưng chọn 0 câu hỏi | `exams.total_questions=0` | `CONTENT_EDITOR` | **Chặn lưu đề, yêu cầu ít nhất 5 câu hỏi** | `422 Unprocessable Entity (ERR_EMPTY_EXAM)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Thời gian làm bài còn lại (remaining_seconds), Số câu trả lời (answered_count)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Thời gian đếm ngược (seconds)** | `-1s (Quá giờ)` | `0s (Hết giờ)` | `450s (Còn 7:30)` | `900s (Khởi đầu 15:00)` | `901s` | `Đồng hồ âm, client tua thời gian` |
| **Số câu chọn đáp án** | `0/20 câu (Nộp trắng)` | `1/20 câu` | `19/20 câu` | `20/20 câu (Đầy đủ)` | `21 câu (Bất thường)` | `Đáp án không nằm trong danh sách câu hỏi` |
| **Điểm số bài thi (Score)** | `-0.5` | `0.0 (Liệt)` | `75.0 (Cấp độ B1)` | `100.0 (Tối đa)` | `100.5` | `Điểm NaN, null` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-EXAM-002-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `LEARNER (Làm bài) / CONTENT_EDITOR (Soạn đề)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-EXAM-002-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-EXAM-002-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-EXAM-002-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-EXAM-002-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-EXAM-002-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-EXAM-002-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-EXAM-002-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-EXAM-002-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-EXAM-002-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-EXAM-002
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-EXAM-002

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- **Kịch bản tích hợp**: `Kiểm tra quản trị ngân hàng đề thi`
- **Hợp đồng kế thừa**: `Exam Management Admin Spec`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-EXAM-002 Giao dien Quan tri Ngan hang De thi
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
