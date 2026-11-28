---
id: features-curriculum-feat-curriculum-001-api-crud-lo-trinh-hoc-va-chang-hoc-cefr-test-spec
layer: 3-leaf
keywords: ["FEAT-CURRICULUM-001", "TASK-P2-01", "memofit-api", "learning_paths", "path_stages", "path_topics", "reading_passages", "system_configurations", "/api/v1/admin/paths", "/api/v1/admin/stages.", "/api/v1/curriculum/paths", "api", "crud", "trinh", "hoc", "chang", "cefr"]
related_code: ["memofit-api/src/services/curriculum.service.js", "memofit-api/src/controllers/curriculum.controller.js", "memofit-api/src/routes/curriculum.route.js"]
ai_links: []
---

# Test Specification: [FEAT-CURRICULUM-001] - API CRUD Lo trinh Hoc va Chang hoc CEFR

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `CURRICULUM` | **Sprint**: `Sprint 2: Khung Lộ Trình CEFR & Kho Từ Vựng`  
> **Cờ đường găng**: 🔴 **[CRITICAL PATH]** | **Bán kính tác động**: **`HIGH`**  
> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- **Vai trò bắt buộc (Required Role)**: `CONTENT_EDITOR hoặc SUPER_ADMIN (với Admin) / LEARNER (với Web)`
- **Yêu cầu JWT Token**: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: learning_paths, path_stages & units
-- Bản ghi kiểm thử mẫu:
learning_paths (id: 1, title: 'CEFR English Journey', total_levels: 6, is_active: true); path_stages (id: 10, path_id: 1, stage_number: 1, cefr_level: 'A1', title: 'Beginner Foundations', is_active: true); units (id: 101, stage_id: 10, unit_number: 1, title: 'Greetings & Introductions', is_unlocked: true)
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `R-01` | Hoàn thành bài kiểm tra Placement B1 | `Lộ trình A1-C2 sẵn sàng` | `LEARNER` | **Tự động nhảy cóc, mở khóa toàn bộ Unit A1-A2** | `200 OK (Roadmap Updated)` |
| `R-02` | Chưa hoàn thành Unit 1 nhưng gọi API vào Unit 2 | `Unit 2 đang is_unlocked=false` | `LEARNER` | **Chặn truy cập bài học, yêu cầu làm tuần tự** | `403 Forbidden (ERR_UNIT_LOCKED)` |
| `R-03` | Tạo Unit mới với sort_order trùng lặp | `Đã có Unit sort_order=3` | `CONTENT_EDITOR` | **Tự động đẩy lùi các Unit phía sau (+1)** | `201 Created (Auto-Shifted)` |
| `R-04` | Xóa Stage đang có 20 Unit con hoạt động | `path_stages chứa phụ thuộc` | `SUPER_ADMIN` | **Từ chối xóa, yêu cầu di chuyển Unit trước** | `409 Conflict (ERR_HAS_DEPENDENCIES)` |

---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`Thứ tự sắp xếp Unit (sort_order), Tên cấp độ CEFR`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Thứ tự chặng (stage_number)** | `0 (Âm/Vô lệ)` | `1 (Chặng đầu)` | `5-10 (Bình thường)` | `50 (Chặng cuối)` | `51 (Vượt trần)` | `null / Chuỗi text` |
| **Tiêu đề bài học (title)** | `2 ký tự` | `3 ký tự ('Unit 1')` | `50 ký tự chuẩn` | `255 ký tự max` | `256 ký tự` | `Khoảng trắng rỗng '   '` |
| **Trạng thái mở khóa (is_unlocked)** | `N/A` | `false (Khóa)` | `N/A` | `true (Mở khóa)` | `N/A` | `SQL Injection / string rác` |

---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CURRICULUM-001-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `CONTENT_EDITOR hoặc SUPER_ADMIN (với Admin) / LEARNER (với Web)` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-FEAT-CURRICULUM-001-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CURRICULUM-001-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-FEAT-CURRICULUM-001-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-FEAT-CURRICULUM-001-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CURRICULUM-001-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-FEAT-CURRICULUM-001-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-FEAT-CURRICULUM-001-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FEAT-CURRICULUM-001-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-FEAT-CURRICULUM-001-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc

### 5.1. Kịch Bản Kiểm Thử Độc Lập · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- 📋 **Kế hoạch Tính năng**: Plan: FEAT-CURRICULUM-001
- 📑 **Đặc tả Kỹ thuật**: Technical Spec: FEAT-CURRICULUM-001

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- **Kịch bản tích hợp**: `Tạo lộ trình CEFR A1 -> C2 và chặng Unit, kiểm tra tính toàn vẹn khóa ngoại và thứ tự sắp xếp sort_order`
- **Hợp đồng kế thừa**: `GET/POST/PUT/DELETE /api/v1/curriculum/paths, /api/v1/curriculum/stages, learning_paths, path_stages tables`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails) · FEAT-CURRICULUM-001 API CRUD Lo trinh Hoc va Chang hoc
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
