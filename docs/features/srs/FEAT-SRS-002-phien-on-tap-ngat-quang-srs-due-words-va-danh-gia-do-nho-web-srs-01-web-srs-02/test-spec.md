---
id: features-srs-feat-srs-002-phien-on-tap-ngat-quang-srs-due-words-va-danh-gia-do-nho-web-srs-01-web-srs-02-test-spec
layer: 3-leaf
keywords: ["FEAT-SRS-002", "TASK-P4-02", "memofit-web", "system_configurations", "user_vocabulary_progress", "/api/v1/client/srs/review.", "/api/v1/srs/review", "phien", "tap", "ngat", "quang", "srs", "due", "words", "danh", "gia", "nho", "web"]
related_code: ["memofit-web/src/features/srs/SrsReviewView.tsx", "memofit-web/src/features/srs/SrsFlashcardSession.tsx"]
ai_links: []
---

# Test Specification: [FEAT-SRS-002] - Phien On tap Ngat quang SRS Due Words va Danh gia Do nho WEB-SRS-01 WEB-SRS-02

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `SRS` | **Sprint**: `Sprint 5: Trí Nhớ Dài Hạn SM-2 & Sổ Tay Từ Vựng`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`LOW`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- **Vai trò bắt buộc (Required Role)**: `LEARNER (Học viên)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: srs_reviews, vocabularies & daily_study_logs
-- Bản ghi kiểm thử mẫu:
srs_reviews (id: 3001, user_id: 101, vocabulary_id: 1001, repetition_number: 2, easiness_factor: 2.50, interval_days: 6, next_review_at: NOW() - INTERVAL '1 hour', last_reviewed_at: NOW() - INTERVAL '6 days'); vocabularies (id: 1001, word: 'resilient')
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Đánh giá điểm 5 (Easy) cho từ đến hạn | `repetition_number=2, interval=6` | `LEARNER` | **Tăng interval lên 15 ngày, tăng EF lên 2.6** | `200 OK (Interval: 15 days)` |
| `R-02` | Đánh giá điểm 1 (Again) cho từ khó | `repetition_number=5, interval=30` | `LEARNER` | **Reset repetition về 1, interval về 1 ngày, giảm EF** | `200 OK (Reset to Day 1)` |
| `R-03` | Học viên vào ôn tập khi không có từ nào đến hạn | `next_review_at > NOW() cho toàn bộ từ` | `LEARNER` | **Hiển thị Empty State chúc mừng đã hoàn thành ôn tập** | `200 OK (Empty Due Queue)` |
| `R-04` | Đánh giá lặp lại 2 lần liên tiếp cho 1 từ trong 1 giây | `Network duplicate request` | `LEARNER` | **Chặn Idempotency, chỉ ghi nhận 1 lần đánh giá** | `409 Conflict (ERR_DUPLICATE_REVIEW)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Chất lượng nhớ (quality_rating 0-5), Hệ số Easiness Factor (EF)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Điểm đánh giá chất lượng (quality)** | `-1 (Âm)` | `0 (Quên hoàn toàn - Again)` | `3 (Đạt chuẩn - Good)` | `5 (Rất dễ - Easy)` | `6 (Vượt trần)` | `String 'good', null, 3.5 float` |
| **Hệ số dễ (Easiness Factor EF)** | `1.29 (Dưới sàn)` | `1.30 (Sàn tối thiểu theo SM-2)` | `2.50 (Mặc định ban đầu)` | `3.00 (Rất cao)` | `3.50` | `Hệ số âm, số 0` |
| **Khoảng cách ôn tập (interval_days)** | `0 ngày` | `1 ngày (Reset chu kỳ)` | `6 ngày (Chu kỳ 2)` | `180 ngày (Nhớ siêu sâu)` | `365 ngày (Trần 1 năm)` | `Số âm, ngày trong quá khứ` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-SRS-002-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `LEARNER (Học viên)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-SRS-002-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-SRS-002-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-SRS-002-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-SRS-002-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-SRS-002-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-SRS-002-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-SRS-002-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-SRS-002-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-SRS-002-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-SRS-002
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-SRS-002

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- **Kịch bản tích hợp**: `Kiểm tra phiên ôn tập ngắt quãng`
- **Hợp đồng kế thừa**: `SRS Review Center Spec`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-SRS-002 Phien On tap Ngat quang SRS Due Words
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
