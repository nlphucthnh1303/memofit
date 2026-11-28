---
id: features-media-feat-media-001-api-quan-ly-video-bai-giang-va-phu-de-song-ngu-tuong-tac-test-spec
layer: 3-leaf
keywords: ["FEAT-MEDIA-001", "TASK-P4-07", "memofit-api", "interactive_videos", "system_configurations", "/api/v1/videos", "/api/v1/videos/:id/subtitles.", "/api/v1/media/videos", "/api/v1/media/upload", "api", "quan", "video", "bai", "giang", "phu", "song", "ngu", "tuong", "tac"]
related_code: ["memofit-api/src/routes/media.route.js", "memofit-api/src/controllers/media.controller.js", "memofit-api/src/middleware/upload.middleware.js"]
ai_links: []
---

# Test Specification: [FEAT-MEDIA-001] - API Quan ly Video Bai giang va Phu de Song ngu Tuong tac

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `MEDIA` | **Sprint**: `Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng`  
> **Cờ đường găng**: 🟢 **[STANDARD]** | **Bán kính tác động**: **`MEDIUM`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- **Vai trò bắt buộc (Required Role)**: `CONTENT_EDITOR (Admin) / LEARNER (Web)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: interactive_videos & video_subtitles
-- Bản ghi kiểm thử mẫu:
interactive_videos (id: 201, title: 'English in Real Life: At the Airport', video_url: 'https://cdn.memofit.vn/videos/airport.mp4', duration_seconds: 180, cefr_level: 'B1'); video_subtitles (id: 5001, video_id: 201, start_time: 12.5, end_time: 16.0, text_en: 'Could I see your boarding pass, please?', text_vi: 'Tôi có thể xem thẻ lên máy bay của bạn không?')
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Phát video đến giây 12.5 | `Video đang chạy bình thường` | `LEARNER` | **Tự động highlight dòng phụ đề tương ứng, cuộn transcript** | `200 OK (Subtitle Synced)` |
| `R-02` | Học viên click vào từ 'boarding' trên phụ đề | `interactive_videos đang phát` | `LEARNER` | **Video tự động dừng tạm thời, mở Popover tra nghĩa** | `200 OK (Video Paused, Word Looked Up)` |
| `R-03` | Biên tập viên nhập start_time > end_time | `Lỗi nhập liệu ngược` | `CONTENT_EDITOR` | **Chặn lưu phụ đề, báo lỗi mốc thời gian** | `422 Unprocessable (ERR_TIMELINE_ORDER)` |
| `R-04` | Tải video với định dạng không hỗ trợ (.flv) | `Chỉ hỗ trợ .mp4, .webm` | `CONTENT_EDITOR` | **Từ chối tải lên, yêu cầu file MP4 H.264** | `415 Unsupported Media Type` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Mốc thời gian phụ đề (start_time, end_time), Độ dài video`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Mốc bắt đầu phụ đề (start_time)** | `-0.1s (Âm)` | `0.0s (Bắt đầu video)` | `12.5s (Chuẩn)` | `180.0s (Kết thúc video)` | `180.1s (Vượt video)` | `String '00:12', null, NaN` |
| **Thời lượng 1 dòng phụ đề (seconds)** | `0.1s (Quá chớp nhoáng)` | `0.5s (Min)` | `3.5s (Chuẩn đọc)` | `10.0s (Max 1 câu)` | `10.1s` | `start_time > end_time` |
| **Độ phân giải video tải lên** | `360p` | `720p HD` | `1080p Full HD` | `4K` | `8K (Quá tải băng thông)` | `File hỏng không có audio stream` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-MEDIA-001-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `CONTENT_EDITOR (Admin) / LEARNER (Web)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-MEDIA-001-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-MEDIA-001-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-MEDIA-001-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-MEDIA-001-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-MEDIA-001-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-MEDIA-001-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-MEDIA-001-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-MEDIA-001-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-MEDIA-001-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-MEDIA-001
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-MEDIA-001

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- **Kịch bản tích hợp**: `Lưu video bài giảng kèm timeline phụ đề song ngữ Anh-Việt đồng bộ theo từng giây`
- **Hợp đồng kế thừa**: `GET/POST /api/v1/media/videos, videos, subtitles tables (bilingual synchronized cues)`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-MEDIA-001 API Quan ly Video Bai giang va Phu
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
