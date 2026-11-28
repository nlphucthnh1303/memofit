---
id: features-vocabulary-feat-vocabulary-003-chuc-nang-nhap-tu-vung-hang-loat-qua-excel-va-json-adm-voc-02-test-spec
layer: 3-leaf
keywords: ["FEAT-VOCABULARY-003", "TASK-P2-06", "memofit-admin", "system_configurations", "vocabularies", "/api/v1/vocabularies/batch", "/api/v1/vocabularies/bulk-import", "/api/v1/vocabularies", "chuc", "nang", "nhap", "vung", "hang", "loat", "qua", "excel", "json", "adm", "voc"]
related_code: ["memofit-admin/src/app/components/vocabulary/vocabulary.ts", "memofit-admin/src/app/components/vocabulary/vocabulary.html"]
ai_links: []
---

# Test Specification: [FEAT-VOCABULARY-003] - Chuc nang Nhap Tu vung Hang loat qua Excel va JSON ADM-VOC-02

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `VOCABULARY` | **Sprint**: `Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`MEDIUM`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- **Vai trò bắt buộc (Required Role)**: `CONTENT_EDITOR (Admin) / LEARNER (Web)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: vocabularies, collections & user_vocabularies
-- Bản ghi kiểm thử mẫu:
collections (id: 1, title: 'Oxford 3000 Core', category: 'GENERAL', total_words: 3000); vocabularies (id: 1001, collection_id: 1, word: 'resilient', ipa: '/rɪˈzɪl.jənt/', part_of_speech: 'adjective', meaning_vi: 'kiên cường, phục hồi nhanh', audio_url: 'https://cdn.memofit.vn/audio/resilient.mp3', example_sentence: 'He was resilient in the face of adversity.'); user_vocabularies (user_id: 101, vocabulary_id: 1001, is_bookmarked: true)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Thêm từ mới đầy đủ audio, IPA, ví dụ | `Bộ từ vựng đang ACTIVE` | `CONTENT_EDITOR` | **Lưu vào kho từ vựng, cấp ID mới** | `201 Created (Word Added)` |
| `R-02` | Thêm từ vựng đã tồn tại trong cùng bộ | `Trùng lặp (collection_id, word)` | `CONTENT_EDITOR` | **Báo lỗi từ đã tồn tại, hiển thị link sửa** | `409 Conflict (ERR_DUPLICATE_WORD)` |
| `R-03` | Upload file Excel import 1000 từ có 5 dòng lỗi | `File hợp lệ format .xlsx` | `CONTENT_EDITOR` | **Rollback toàn bộ hoặc ghi nhận dòng lỗi** | `422 Unprocessable Entity (Row Report)` |
| `R-04` | Học viên bookmark từ chưa học bao giờ | `user_vocabularies chưa có bản ghi` | `LEARNER` | **Tạo bản ghi mới với is_bookmarked=true** | `200 OK (Bookmarked)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Từ vựng (word), Phiên âm (ipa), File âm thanh (audio_url)`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Từ vựng (word)** | `0 ký tự (Rỗng)` | `1 ký tự ('a')` | `15 ký tự ('accomplishment')` | `100 ký tự` | `101 ký tự` | `Ký tự có dấu tiếng Việt, số, emoji` |
| **Phiên âm IPA** | `Thiếu gạch chéo 'heləʊ'` | `Chuẩn '/həˈləʊ/'` | `Ngữ điệu phức tạp` | `Dài 100 ký tự` | `101 ký tự` | `Ký tự rác không thuộc bảng IPA` |
| **Dung lượng file âm thanh (Audio)** | `0 KB (File rỗng)` | `1 KB (Hợp lệ)` | `500 KB (Chuẩn mp3)` | `5 MB (Giới hạn max)` | `5.1 MB (Vượt trần)` | `File exe, script giả dạng đuôi mp3` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-VOCABULARY-003-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `CONTENT_EDITOR (Admin) / LEARNER (Web)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-VOCABULARY-003-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-VOCABULARY-003-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-VOCABULARY-003-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-VOCABULARY-003-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-VOCABULARY-003-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-VOCABULARY-003-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-VOCABULARY-003-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-VOCABULARY-003-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-VOCABULARY-003-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-VOCABULARY-003
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-VOCABULARY-003

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- **Kịch bản tích hợp**: `Upload file Excel 500 từ vựng mẫu, kiểm tra parse transaction atomic và rollback khi có lỗi dòng`
- **Hợp đồng kế thừa**: `POST /api/v1/vocabularies/import/preview, POST /api/v1/vocabularies/import/confirm, ExcelJS (chỉ .xlsx)`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-VOCABULARY-003 Chuc nang Nhap Tu vung Hang loat qua
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
